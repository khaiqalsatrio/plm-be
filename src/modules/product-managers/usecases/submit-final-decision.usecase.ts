import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { ApprovalDecision, AssessmentStatus, ReviewStatus, AuditActionType } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentApproval } from 'src/entities/assessment-approval.entity';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { CreateNotificationUseCase } from 'src/modules/notifications/usecases/create-notification.usecase';

import { SubmitFinalDecisionDto } from '../dto/product-manager.dto';

@Injectable()
export class SubmitFinalDecisionUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    private readonly dataSource: DataSource,
    private readonly createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute(id: string, dto: SubmitFinalDecisionDto, logged: AuthenticatedUser) {
    const assessment = await this.assessmentRepo.findOne({ 
        where: { id },
        relations: ['product']
    });
    if (!assessment) {
      throw new NotFoundException('Assessment tidak ditemukan');
    }

    // STRICT VALIDATION: PM cannot APPROVE if reviews are incomplete
    const isApprove = [ApprovalDecision.APPROVE, ApprovalDecision.APPROVE_WITH_CONDITION].includes(dto.decision as ApprovalDecision);
    if (
      isApprove &&
      (assessment.technical_status !== ReviewStatus.REVIEWED ||
       assessment.business_status !== ReviewStatus.REVIEWED ||
       assessment.legal_status !== ReviewStatus.REVIEWED)
    ) {
      throw new BadRequestException('Keputusan Final (Approve) tidak dapat diambil karena review teknis, bisnis, atau legal belum lengkap.');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Save Approval Record
      const approval = new AssessmentApproval();
      approval.assessment_id = id;
      approval.approver_id = logged.id;
      approval.decision = dto.decision;
      approval.decision_note = dto.decision_note;
      approval.follow_up_action = dto.follow_up_action;
      approval.due_date = dto.due_date;
      approval.approved_at = new Date();
      await queryRunner.manager.save(approval);

      // 2. Update ProductAssessment status
      if (dto.decision === ApprovalDecision.REJECT) {
        assessment.overall_status = AssessmentStatus.REJECTED;
      } else if (dto.decision === ApprovalDecision.NEED_REVISION) {
        assessment.overall_status = AssessmentStatus.NEED_REVISION;
      } else if (dto.decision === ApprovalDecision.HOLD) {
        assessment.overall_status = AssessmentStatus.IN_REVIEW; 
      } else if (isApprove) {
        assessment.overall_status = AssessmentStatus.APPROVED;
        assessment.approved_at = new Date();
        assessment.approved_by = logged.id;
      }
      
      assessment.decision_note = dto.decision_note;
      assessment.pm_recommendation = dto.pm_recommendation;
      assessment.pm_id = logged.id;
      
      await queryRunner.manager.save(assessment);

      // 3. Audit Log
      const log = new AssessmentAuditLog();
      log.assessment_id = id;
      
      if (dto.decision === ApprovalDecision.REJECT) {
        log.action_type = AuditActionType.REJECT;
      } else if (isApprove) {
        log.action_type = AuditActionType.APPROVE;
      } else {
        log.action_type = AuditActionType.UPDATE;
      }

      log.actor_id = logged.id;
      log.note = `PM Decision: ${dto.decision}. Note: ${dto.decision_note || '-'}`;
      await queryRunner.manager.save(log);

      await queryRunner.commitTransaction();
      
      // TRIGGER NOTIFICATION: Notify PO of the decision
      try {
        if (assessment.product?.owner_id) {
          let title = 'Keputusan Manajer Produk';
          let type: 'INFO' | 'SUCCESS' | 'ERROR' | 'WARNING' = 'INFO';
          let icon = 'Info';

          if (isApprove) {
            title = 'Asesmen DISETUJUI';
            type = 'SUCCESS';
            icon = 'CheckCircle';
          } else if (dto.decision === ApprovalDecision.REJECT) {
            title = 'Asesmen DITOLAK';
            type = 'ERROR';
            icon = 'XCircle';
          } else if (dto.decision === ApprovalDecision.NEED_REVISION) {
            title = 'Revisi Dibutuhkan';
            type = 'WARNING';
            icon = 'AlertCircle';
          }

          await this.createNotificationUseCase.execute({
            title,
            message: `Keputusan PM untuk ${assessment.assessment_no}: ${dto.decision.toUpperCase()}. Catatan: ${dto.decision_note || 'Tidak ada catatan.'}`,
            icon,
            type,
            category: 'APPROVAL',
            url: `/owner/assessments/${id}`,
            user_id: assessment.product.owner_id,
            is_read: 0
          }, logged as any);
        }
      } catch (notifyError) {
        console.error('[Notification Trigger] Failed to send decision notification to PO', notifyError);
      }

      let message = `Keputusan ${dto.decision} berhasil disimpan`;
      if (isApprove && assessment.total_score < 60) {
          message += ". Peringatan: Skor di bawah ambang batas (60).";
      }

      return { 
          success: true, 
          message, 
          status: assessment.overall_status 
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
