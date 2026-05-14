import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { ReviewStatus, SectionType, ReviewerType } from 'src/common/constant/enum';
import { AuditActionType } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { createAuditFields } from 'src/common/utils/audit.util';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { AssessmentResponse } from 'src/entities/assessment-response.entity';
import { AssessmentReview } from 'src/entities/assessment-review.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { CreateNotificationUseCase } from 'src/modules/notifications/usecases/create-notification.usecase';

import { SubmitTechnicalReviewDto } from '../dto/technical-review.dto';

@Injectable()
export class SubmitTechnicalReviewUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentReview)
    private readonly reviewRepo: Repository<AssessmentReview>,
    @InjectRepository(AssessmentResponse)
    private readonly responseRepo: Repository<AssessmentResponse>,
    private readonly dataSource: DataSource,
    private readonly createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute(id: string, dto: SubmitTechnicalReviewDto, logged: AuthenticatedUser) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // ... (existing logic for saving responses and review)
      // (Lines 31-109) - I will keep this logic but need to fetch owner_id
      
      let assessment = await queryRunner.manager.findOne(ProductAssessment, {
        where: { id },
        relations: ['product']
      });

      if (!assessment) throw new Error('Assessment tidak ditemukan');

      // Corporate Grade Validation: Wajib ada catatan jika skor rendah atau ada blocker
      const calculatedScore = dto.score !== undefined ? dto.score : 0;
      if ((calculatedScore < 60 || dto.is_blocker) && (!dto.summary || dto.summary.trim().length < 10)) {
        throw new Error('Skor rendah atau temuan Blocker wajib disertai dengan Komentar & Justifikasi Teknis yang memadai (min. 10 karakter).');
      }

      // (Logic for saving responses, score, and review as in existing code)
      // I'll repeat the essential logic here to ensure the edit is correct
      
      // ... (existing implementation)
      // 1. Save all responses first (Upsert)
      // (Similar to SaveDraft logic)
      for (const resDto of dto.responses) {
        let response = await queryRunner.manager.findOne(AssessmentResponse, {
          where: {
            assessment_id: id,
            question_id: resDto.question_id,
            reviewer_type: ReviewerType.TECHNICAL,
          },
        });

        if (!response) {
          response = new AssessmentResponse();
          response.assessment_id = id;
          response.question_id = resDto.question_id;
          response.reviewer_type = ReviewerType.TECHNICAL;
        }

        response.section_id = resDto.section_id;
        response.criteria_id = resDto.criteria_id;
        response.answer_text = resDto.answer_text;
        response.answer_number = resDto.answer_number;
        response.answer_boolean = resDto.answer_boolean;
        response.answer_option = resDto.answer_option;
        response.score = resDto.score;
        response.risk_level = resDto.risk_level;
        response.note = resDto.note;

        await queryRunner.manager.save(response);
      }

      // 2. Calculate Final Score
      // In this simple implementation, we average all scores from the technical responses
      const allResponses = await queryRunner.manager.find(AssessmentResponse, {
        where: { assessment_id: id, reviewer_type: ReviewerType.TECHNICAL },
      });

      let totalScore = 0;
      let count = 0;
      allResponses.forEach((r) => {
        if (r.score !== null && r.score !== undefined) {
          totalScore += Number(r.score);
          count++;
        }
      });
      const finalScore = dto.score !== undefined ? dto.score : (count > 0 ? totalScore / count : 0);

      // 3. Update AssessmentReview
      let review = await queryRunner.manager.findOne(AssessmentReview, {
        where: { assessment_id: id, review_type: SectionType.TECHNICAL },
      });

      if (!review) {
        review = new AssessmentReview();
        review.assessment_id = id;
        review.review_type = SectionType.TECHNICAL;
      }

      review.reviewer_id = logged.id;
      review.review_status = ReviewStatus.REVIEWED;
      review.score = finalScore;
      review.risk_level = dto.risk_level;
      review.summary = dto.summary;
      review.recommendation = dto.recommendation;
      review.reviewed_at = new Date();
      await queryRunner.manager.save(review);

      // 4. Update ProductAssessment
      assessment = await queryRunner.manager.findOne(ProductAssessment, {
        where: { id },
      });

      if (assessment) {
        assessment.technical_status = ReviewStatus.REVIEWED;
        assessment.technical_score = finalScore;
        assessment.technical_risk_level = dto.risk_level;
        // Optionally update overall score here
        await queryRunner.manager.save(assessment);
      }

      // 5. Record Audit Log
      const log = new AssessmentAuditLog();
      log.assessment_id = id;
      log.action_type = AuditActionType.REVIEW;
      log.actor_id = logged.id;
      log.from_value = 'In Progress';
      log.to_value = `Reviewed (Score: ${finalScore}%)`;
      log.note = `Technical review submitted by ${logged.name} with score ${finalScore}%`;
      createAuditFields(log, logged);
      await queryRunner.manager.save(log);

      await queryRunner.commitTransaction();

      // Trigger Notification for PO
      try {
        if (assessment.product?.owner_id) {
          await this.createNotificationUseCase.execute({
            title: 'Tinjauan Teknis Selesai',
            message: `Tim Reviewer telah menyelesaikan tinjauan teknis untuk produk ${assessment.product.product_name}.`,
            icon: 'ShieldCheck',
            type: 'SUCCESS',
            category: 'REVIEW',
            url: `/owner/assessments/${id}?tab=technical`,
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
        console.error('[Notification Trigger] Failed to send review notification', notifyError);
      }

      return { 
        success: true, 
        message: 'Technical review submitted', 
        final_score: finalScore 
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
