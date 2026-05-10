import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, ReviewStatus } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { ProductAssessment } from 'src/entities/product-assessment.entity';



@Injectable()
export class GetTechnicalQueueUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async paginate(page: number = 1, limit: number = 10, logged: AuthenticatedUser, status?: string, search?: string, period: string = 'all', startDate?: string, endDate?: string) {
    const skip = (page - 1) * limit;
    const now = new Date();
    let filterStartDate: Date;
    let filterEndDate: Date;

    if (period === 'today') {
      filterStartDate = new Date(now.setHours(0, 0, 0, 0));
    } else if (period === 'week') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      filterStartDate = new Date(now.setDate(diff));
      filterStartDate.setHours(0, 0, 0, 0);
    } else if (period === 'month') {
      filterStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'year') {
      filterStartDate = new Date(now.getFullYear(), 0, 1);
    } else if (period === 'custom' && startDate) {
      filterStartDate = new Date(startDate);
      filterStartDate.setHours(0, 0, 0, 0);
      if (endDate) {
        filterEndDate = new Date(endDate);
        filterEndDate.setHours(23, 59, 59, 999);
      }
    }
    
    const statuses = status 
      ? [AssessmentStatus.SUBMITTED, AssessmentStatus.IN_REVIEW, AssessmentStatus.APPROVED, AssessmentStatus.REJECTED, AssessmentStatus.NEED_REVISION]
      : [AssessmentStatus.SUBMITTED, AssessmentStatus.IN_REVIEW];

    const query = this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.business_unit', 'business_unit')
      .leftJoinAndSelect('product.owner', 'owner')
      .leftJoinAndSelect('assessment.template', 'template')
      .where('assessment.overall_status IN (:...statuses)', { statuses });

    if (filterStartDate) {
      query.andWhere('assessment.updated_at >= :filterStartDate', { filterStartDate });
    }
    if (filterEndDate) {
      query.andWhere('assessment.updated_at <= :filterEndDate', { filterEndDate });
    }

    if (status) {
      // Jika status = 'reviewed', kita gunakan parameter ini (dipanggil oleh Riwayat Tinjauan)
      query.andWhere('assessment.technical_status = :status', { status });
    } else {
      // Jika tidak ada status (dipanggil oleh Antrean Tinjauan), HANYA tampilkan yang belum direview
      query.andWhere('assessment.technical_status IN (:...pendingStatuses)', { 
        pendingStatuses: [ReviewStatus.NOT_STARTED, ReviewStatus.IN_PROGRESS] 
      });
    }

    if (search) {
      query.andWhere('(product.product_name ILIKE :search OR assessment.assessment_no ILIKE :search)', { 
        search: `%${search}%` 
      });
    }

    // Default sorting: Newest submitted first, then by priority
    query.orderBy('assessment.submitted_at', 'DESC')
      .addOrderBy('product.priority', 'DESC');

    const [data, total] = await query.skip(skip).take(limit).getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        last_page: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, logged: AuthenticatedUser) {
    const assessment = await this.assessmentRepo.findOne({
      where: { id },
      relations: [
        'product', 
        'product.category', 
        'product.business_unit', 
        'template', 
        'template.sections',
        'template.sections.criteria',
        'template.sections.criteria.questions',
        'responses',
        'reviews',
      ],
    });

    if (!assessment) {
      throw new Error('Assessment tidak ditemukan');
    }

    // Add logic to check if this user is allowed to review (optional for now)
    
    return assessment;
  }
}
