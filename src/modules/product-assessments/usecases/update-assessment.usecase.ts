import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, AuditActionType } from 'src/common/constant/enum';
import { LoggedDto } from 'src/common/dtos/logged.dto';
import { updateAuditFields, createAuditFields } from 'src/common/utils/audit.util';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { Product } from 'src/entities/product.entity';

import { UpdateProductAssessmentDto } from '../dto/product-assessment.dto';


@Injectable()
export class UpdateAssessmentUseCase {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentAuditLog)
    private readonly auditRepo: Repository<AssessmentAuditLog>,
  ) {}

  async execute(id: string, dto: UpdateProductAssessmentDto, logged: LoggedDto) {
    const assessment = await this.assessmentRepo.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!assessment) throw new Error('Assessment tidak ditemukan');
    if (assessment.product.owner_id !== logged.id) throw new Error('Anda tidak memiliki akses');
    
    if (assessment.overall_status !== AssessmentStatus.DRAFT && assessment.overall_status !== AssessmentStatus.NEED_REVISION) {
      throw new Error('Assessment tidak dapat diedit pada status saat ini');
    }

    // Update Product data
    const product = assessment.product;

    // Identify changed fields for highlighting (BR-193)
    const changedFields: { field: string; from: any; to: any }[] = [];
    const fieldsToTrack = ['product_name', 'description', 'objective', 'target_market', 'value_proposition'];
    
    fieldsToTrack.forEach(field => {
      if (dto[field] !== undefined && dto[field] !== product[field]) {
        changedFields.push({
          field,
          from: product[field],
          to: dto[field]
        });
        product[field] = dto[field];
      }
    });

    // Update other fields
    if (dto.product_category_id) product.product_category_id = dto.product_category_id;
    if (dto.business_unit_id) product.business_unit_id = dto.business_unit_id;
    if (dto.product_type) product.product_type = dto.product_type;
    if (dto.stage) product.stage = dto.stage;
    if (dto.priority) product.priority = dto.priority;
    if (dto.product_manager_id) product.product_manager_id = dto.product_manager_id;

    updateAuditFields(product, logged);
    await this.productRepo.save(product);

    // Update Assessment data
    if (dto.template_id) assessment.template_id = dto.template_id;
    if (dto.assessment_type) assessment.assessment_type = dto.assessment_type;
    
    updateAuditFields(assessment, logged);
    const savedAssessment = await this.assessmentRepo.save(assessment);

    // 3. Create Audit Logs for each change
    if (changedFields.length > 0) {
      for (const change of changedFields) {
        const log = new AssessmentAuditLog();
        log.assessment_id = id;
        log.action_type = AuditActionType.PRODUCT_UPDATED;
        log.actor_id = logged.id;
        log.from_value = String(change.from || '-');
        log.to_value = String(change.to || '-');
        log.note = `Field ${change.field} diperbarui oleh ${logged.name}`;
        createAuditFields(log, logged);
        await this.auditRepo.save(log);
      }
    } else {
      const log = new AssessmentAuditLog();
      log.assessment_id = id;
      log.action_type = AuditActionType.UPDATE;
      log.actor_id = logged.id;
      log.note = `Assessment updated by ${logged.name}`;
      createAuditFields(log, logged);
      await this.auditRepo.save(log);
    }

    return savedAssessment;
  }
}
