import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ReviewStatus, AuditActionType, ReviewRecommendation } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { AssessmentResponse } from 'src/entities/assessment-response.entity';
import { AssessmentReview } from 'src/entities/assessment-review.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { CreateNotificationUseCase } from 'src/modules/notifications/usecases/create-notification.usecase';

import { SubmitLegalReviewDto } from '../dto/legal-review.dto';

@Injectable()
export class SubmitLegalReviewUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentResponse)
    private readonly responseRepo: Repository<AssessmentResponse>,
    @InjectRepository(AssessmentReview)
    private readonly reviewRepo: Repository<AssessmentReview>,
    @InjectRepository(AssessmentAuditLog)
    private readonly auditRepo: Repository<AssessmentAuditLog>,
    private readonly createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute(id: string, dto: SubmitLegalReviewDto, logged: AuthenticatedUser) {
    const assessment = await this.assessmentRepo.findOne({ 
      where: { id },
      relations: ['product']
    });

    if (!assessment) {
      throw new Error('Assessment tidak ditemukan');
    }

    // 1. Save Responses if provided
    if (dto.responses && dto.responses.length > 0) {
      for (const resDto of dto.responses) {
        let response = await this.responseRepo.findOne({
          where: {
            assessment_id: id,
            criteria_id: resDto.criteria_id,
            reviewer_type: 'legal' as any,
          },
        });

        if (!response) {
          response = new AssessmentResponse();
          response.assessment_id = id;
          response.criteria_id = resDto.criteria_id;
          response.reviewer_type = 'legal' as any;
        }

        response.score = resDto.score;
        response.note = resDto.note;
        await this.responseRepo.save(response);
      }
    }

    // 2. Fetch all responses to calculate final score and check for Hard Blocker
    const responses = await this.responseRepo.find({
      where: { assessment_id: id, reviewer_type: 'legal' as any },
      relations: ['criteria']
    });

    // Business Rule (PRD 15.2): Hard Stop if Regulatory Compliance is critically low
    const complianceResponse = responses.find(r => r.criteria?.criteria_code === 'LEGAL-COMP');
    if (complianceResponse && complianceResponse.score <= 20 && dto.recommendation === ReviewRecommendation.PASS) {
      throw new Error('Pelanggaran Kepatuhan Regulasi (Skor <= 20) adalah Hard Blocker. Rekomendasi "PASS" tidak diizinkan sebelum perbaikan.');
    }

    let totalScore = dto.score !== undefined ? dto.score : 0;
    if (dto.score === undefined && responses.length > 0) {
      const sum = responses.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0);
      totalScore = sum / responses.length;
    }

    // 3. Create/Update AssessmentReview
    let review = await this.reviewRepo.findOne({
      where: { assessment_id: id, review_type: 'legal' as any },
    });

    if (!review) {
      review = new AssessmentReview();
      review.assessment_id = id;
      review.review_type = 'legal' as any;
    }

    review.reviewer_id = logged.id;
    review.review_status = ReviewStatus.REVIEWED;
    review.score = totalScore;
    review.risk_level = dto.risk_level;
    review.summary = dto.summary;
    review.recommendation = dto.recommendation;
    review.reviewed_at = new Date();

    await this.reviewRepo.save(review);

    // 4. Update ProductAssessment
    const oldStatus = assessment.legal_status;
    assessment.legal_status = ReviewStatus.REVIEWED;
    assessment.legal_score = totalScore;
    assessment.legal_risk_level = dto.risk_level;

    // 5. Audit Log
    const auditLog = new AssessmentAuditLog();
    auditLog.assessment_id = id;
    auditLog.actor_id = logged.id;
    auditLog.action_type = AuditActionType.REVIEW;
    auditLog.from_value = oldStatus;
    auditLog.to_value = ReviewStatus.REVIEWED;
    auditLog.note = `Legal review submitted by ${logged.name} with score ${totalScore.toFixed(2)}%. Recommendation: ${dto.recommendation}.`;

    await this.assessmentRepo.save(assessment);
    await this.auditRepo.save(auditLog);

    // Trigger Notification for PO
    try {
      if (assessment.product?.owner_id) {
        await this.createNotificationUseCase.execute({
          title: 'Tinjauan Hukum Selesai',
          message: `Tim Legal Reviewer telah menyelesaikan tinjauan hukum untuk produk ${assessment.product.product_name}. Skor: ${totalScore.toFixed(0)}%`,
          icon: 'Shield',
          type: 'INFO',
          category: 'REVIEW',
          url: `/owner/assessments/${id}?tab=legal`,
          user_id: assessment.product.owner_id,
          is_read: 0
        }, logged as any);
      }

      // NOTIFY PM: If all reviews are finished
      if (
        assessment.pm_id &&
        assessment.technical_status === ReviewStatus.REVIEWED &&
        assessment.business_status === ReviewStatus.REVIEWED &&
        assessment.legal_status === ReviewStatus.REVIEWED
      ) {
        await this.createNotificationUseCase.execute({
          title: 'Asesmen Siap Diputuskan',
          message: `Seluruh tinjauan domain untuk ${assessment.assessment_no} (${assessment.product?.product_name}) telah selesai. Mohon berikan keputusan final.`,
          icon: 'Gavel',
          type: 'INFO',
          category: 'APPROVAL',
          url: `/product-manager/assessment/${id}`,
          user_id: assessment.pm_id,
          is_read: 0
        }, logged as any);
      }
    } catch (notifyError) {
      console.error('[Notification Trigger] Failed to send legal review notification', notifyError);
    }

    return assessment;
  }
}
