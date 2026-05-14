import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class GetApproverHistoryUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute(page: number, limit: number, search?: string) {
    const query = this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('product.owner', 'owner')
      .leftJoinAndSelect('product.category', 'category')
      .where('assessment.overall_status IN (:...statuses)', { 
        statuses: [
          AssessmentStatus.APPROVED, 
          AssessmentStatus.REJECTED, 
          AssessmentStatus.NEED_REVISION
        ] 
      });
    
    if (search) {
      query.andWhere('(product.product_name ILIKE :search OR assessment.assessment_no ILIKE :search)', { 
        search: `%${search}%` 
      });
    }
    
    query.orderBy('assessment.updated_at', 'DESC');

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        total_page: Math.ceil(total / limit),
      },
    };
  }
}
