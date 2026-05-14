import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { AssessmentApproval } from 'src/entities/assessment-approval.entity';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { User } from 'src/entities/user.entity';
import { AssessmentStatus, ApprovalDecision, AuditActionType } from 'src/common/constant/enum';

@Injectable()
export class ApproveBusinessOwnerAssessmentUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentApproval)
    private readonly approvalRepo: Repository<AssessmentApproval>,
    private readonly dataSource: DataSource,
  ) {}

  async execute(id: string, decision: ApprovalDecision, note: string, logged: User) {
    const assessment = await this.assessmentRepo.findOne({
      where: { id },
      relations: ['product', 'product.business_unit'],
    });

    if (!assessment) {
      throw new NotFoundException('Asesmen tidak ditemukan');
    }

    // Security check: BO only handles assessment in their BU
    if (assessment.product.business_unit_id !== logged.business_unit_id) {
      throw new ForbiddenException('Anda tidak memiliki akses ke unit bisnis ini');
    }

    // Business Logic: BO can only approve if assessment is IN_REVIEW
    if (assessment.overall_status !== AssessmentStatus.IN_REVIEW) {
      throw new BadRequestException('Asesmen tidak berada dalam tahap peninjauan');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Create Approval Record
      const approval = this.approvalRepo.create({
        assessment_id: id,
        approver_id: logged.id,
        decision: decision,
        decision_note: note,
        approved_at: new Date(),
      });
      await queryRunner.manager.save(approval);

      // 2. Add Audit Log
      const auditLog = queryRunner.manager.create(AssessmentAuditLog, {
        assessment_id: id,
        action_type: decision === ApprovalDecision.REJECT ? AuditActionType.REJECT : AuditActionType.APPROVE,
        note: `Business Owner (${logged.name}) memberikan keputusan digital: ${decision.toUpperCase()}. Catatan: ${note || '-'}`,
        created_at: new Date(),
      });
      await queryRunner.manager.save(auditLog);

      // Note: We DON'T change the overall_status to APPROVED here.
      // Final approval is done by the "Approver" role after verifying the physical signature.
      // This is Step 4 in the Hybrid Workflow.

      await queryRunner.commitTransaction();
      return { success: true, message: `Persetujuan strategis berhasil disimpan: ${decision}` };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
