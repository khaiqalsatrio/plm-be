import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, ReviewStatus, AuditActionType } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { CreateNotificationUseCase } from 'src/modules/notifications/usecases/create-notification.usecase';

import { ReturnBusinessReviewDto } from '../dto/business-review.dto';

@Injectable()
export class ReturnBusinessReviewUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentAuditLog)
    private readonly auditRepo: Repository<AssessmentAuditLog>,
    private readonly createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute(id: string, dto: ReturnBusinessReviewDto, logged: AuthenticatedUser) {
    const assessment = await this.assessmentRepo.findOne({ 
      where: { id },
      relations: ['product']
    });

    if (!assessment) {
      throw new Error('Assessment tidak ditemukan');
    }

    if (assessment.business_status === ReviewStatus.REVIEWED || assessment.business_status === ReviewStatus.FINALIZED) {
      throw new Error('Review bisnis sudah selesai dilakukan dan tidak dapat dikembalikan');
    }

    // Update statuses
    const oldStatus = assessment.business_status;
    assessment.business_status = ReviewStatus.RETURNED;
    assessment.overall_status = AssessmentStatus.NEED_REVISION;

    // Create Audit Log
    const auditLog = new AssessmentAuditLog();
    auditLog.assessment_id = assessment.id;
    auditLog.actor_id = logged.id;
    auditLog.action_type = AuditActionType.RETURN;
    auditLog.from_value = oldStatus;
    auditLog.to_value = ReviewStatus.RETURNED;
    auditLog.note = `Business review returned for revision. Reason: ${dto.reason}`;

    await this.assessmentRepo.save(assessment);
    await this.auditRepo.save(auditLog);

    // Trigger Notification for PO
    try {
      if (assessment.product?.owner_id) {
        await this.createNotificationUseCase.execute({
          title: 'Asesmen Dikembalikan (Business Review)',
          message: `Tim Business Reviewer mengembalikan produk ${assessment.product.product_name} untuk direvisi. Alasan: ${dto.reason}`,
          icon: 'RotateCcw',
          type: 'WARNING',
          category: 'REVIEW',
          url: `/owner/assessments/${id}?tab=business`,
          user_id: assessment.product.owner_id,
          is_read: 0
        }, logged as any);
      }
    } catch (notifyError) {
      console.error('[Notification Trigger] Failed to send return business review notification', notifyError);
    }

    return assessment;
  }
}
