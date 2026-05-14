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

import { SubmitBusinessReviewDto } from '../dto/business-review.dto';

@Injectable()
export class SubmitBusinessReviewUseCase {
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

  async execute(id: string, dto: SubmitBusinessReviewDto, logged: AuthenticatedUser) {
    const assessment = await this.assessmentRepo.findOne({ 
      where: { id },
      relations: ['product']
    });

    if (!assessment) {
      throw new Error('Assessment tidak ditemukan');
    }

    // 1. Validation: Blocker requires justification
    const calculatedScore = dto.score !== undefined ? dto.score : 0;
    if ((dto.is_blocker || (calculatedScore > 0 && calculatedScore <= 20)) && (!dto.summary || dto.summary.trim().length < 10)) {
      throw new Error('Penemuan Business Blocker atau skor sangat rendah wajib disertai dengan Justifikasi Bisnis yang memadai (min. 10 karakter).');
    }

    // 2. Process Responses & Calculate Score
    let totalScore = 0;
    if (dto.responses && dto.responses.length > 0) {
      // Save detailed responses
      for (const res of dto.responses) {
        let response = await this.responseRepo.findOne({
          where: { 
            assessment_id: id, 
            criteria_id: res.criteria_id,
            reviewer_type: 'business' as any
          }
        });

        if (!response) {
          response = new AssessmentResponse();
          response.assessment_id = id;
          response.criteria_id = res.criteria_id;
          response.reviewer_type = 'business' as any;
        }

        response.score = res.score;
        response.note = res.note;
        await this.responseRepo.save(response);
      }

      // Calculate automated average
      const sum = dto.responses.reduce((acc, curr) => acc + curr.score, 0);
      totalScore = sum / dto.responses.length;
    } else if (dto.score !== undefined) {
      totalScore = dto.score;
    }

    // 2. Business Rule: Soft Blocker (Strategic Alignment)
    // Find Strategic Alignment response (usually BUS-STRAT)
    const responses = await this.responseRepo.find({
      where: { assessment_id: id, reviewer_type: 'business' as any },
      relations: ['criteria']
    });
    
    const stratResponse = responses.find(r => r.criteria?.criteria_code === 'BUS-STRAT');
    if (stratResponse && stratResponse.score <= 20 && dto.recommendation === ReviewRecommendation.PASS) {
      // PRD 15.2: Soft warning (In BE we can log or allow, but here we'll add a note to audit)
      console.log(`[BusinessReview] Warning: Low Strategic Alignment for assessment ${id}`);
    }

    // 3. Create/Update AssessmentReview record
    let review = await this.reviewRepo.findOne({
      where: { assessment_id: id, review_type: 'business' as any },
    });

    if (!review) {
      review = new AssessmentReview();
      review.assessment_id = id;
      review.review_type = 'business' as any;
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
    const oldStatus = assessment.business_status;
    assessment.business_status = ReviewStatus.REVIEWED;
    assessment.business_score = totalScore;
    assessment.business_risk_level = dto.risk_level;

    // 5. Audit Log
    const auditLog = new AssessmentAuditLog();
    auditLog.assessment_id = id;
    auditLog.actor_id = logged.id;
    auditLog.action_type = AuditActionType.REVIEW;
    auditLog.from_value = oldStatus;
    auditLog.to_value = ReviewStatus.REVIEWED;
    auditLog.note = `Business review submitted by ${logged.name} with score ${totalScore.toFixed(2)}. Strategic Alignment: ${stratResponse?.score || 'N/A'}. Manual Blocker: ${dto.is_blocker ? 'YES' : 'NO'}`;

    await this.assessmentRepo.save(assessment);
    await this.auditRepo.save(auditLog);

    // Trigger Notification for PO
    try {
      if (assessment.product?.owner_id) {
        await this.createNotificationUseCase.execute({
          title: 'Tinjauan Bisnis Selesai',
          message: `Tim Business Reviewer telah menyelesaikan tinjauan bisnis untuk produk ${assessment.product.product_name} dengan skor ${totalScore.toFixed(0)}%.`,
          icon: 'Briefcase',
          type: 'INFO',
          category: 'REVIEW',
          url: `/owner/assessments/${id}?tab=business`,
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
      console.error('[Notification Trigger] Failed to send business review notification', notifyError);
    }

    return assessment;
  }
}
