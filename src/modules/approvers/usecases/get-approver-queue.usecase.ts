import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, DocumentType } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class GetApproverQueueUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute(page: number, limit: number, search?: string, riskLevel?: string) {
    // Queue filter: assessments that are IN_REVIEW and might have PM decision.
    // In many PLMs, we show everything that's 'in_review' for the approver.
    const query = this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('product.owner', 'owner')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('assessment.approvals', 'approvals')
      .leftJoinAndSelect('assessment.attachments', 'attachments')
      .where('assessment.overall_status = :status', { status: AssessmentStatus.IN_REVIEW });
    
    if (search) {
      query.andWhere('(product.product_name ILIKE :search OR assessment.assessment_no ILIKE :search)', { 
        search: `%${search}%` 
      });
    }

    if (riskLevel) {
      const risk = riskLevel.toLowerCase();
      if (risk === 'low') {
        query.andWhere('assessment.total_score >= 70');
      } else if (risk === 'medium') {
        query.andWhere('assessment.total_score >= 40 AND assessment.total_score < 70');
      } else if (risk === 'high') {
        query.andWhere('assessment.total_score < 40');
      }
    }
    
    query.orderBy('assessment.updated_at', 'DESC');

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Map data to include "signed_document_present" indicator
    const result = data.map(item => {
      const hasSignedDoc = item.attachments?.some(a => a.document_type === DocumentType.SIGNED_DOCUMENT);
      return {
        ...item,
        is_signed_document_present: hasSignedDoc,
      };
    });

    return {
      data: result,
      meta: {
        total,
        page,
        limit,
        total_page: Math.ceil(total / limit),
      },
    };
  }
}
