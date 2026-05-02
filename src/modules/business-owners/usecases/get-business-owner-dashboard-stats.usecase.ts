import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { User } from 'src/entities/user.entity';

@Injectable()
export class GetBusinessOwnerDashboardStatsUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute(logged: User) {
    const buId = logged.business_unit_id;

    // Total Products in BU
    const totalProducts = await this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoin('assessment.product', 'product')
      .where('product.business_unit_id = :buId', { buId })
      .andWhere('assessment.overall_status != :draft', { draft: AssessmentStatus.DRAFT })
      .getCount();

    // Status Counts
    const statusCounts = await this.assessmentRepo.createQueryBuilder('assessment')
      .select('assessment.overall_status', 'status')
      .addSelect('COUNT(*)', 'count')
      .leftJoin('assessment.product', 'product')
      .where('product.business_unit_id = :buId', { buId })
      .andWhere('assessment.overall_status != :draft', { draft: AssessmentStatus.DRAFT })
      .groupBy('assessment.overall_status')
      .getRawMany();

    // Risk Distribution
    const riskDistribution = await this.assessmentRepo.createQueryBuilder('assessment')
      .select('assessment.technical_risk_level', 'risk')
      .addSelect('COUNT(*)', 'count')
      .leftJoin('assessment.product', 'product')
      .where('product.business_unit_id = :buId', { buId })
      .andWhere('assessment.overall_status != :draft', { draft: AssessmentStatus.DRAFT })
      .groupBy('assessment.technical_risk_level')
      .getRawMany();

    // Strategic Alerts (Stuck > 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const strategicAlerts = await this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .where('product.business_unit_id = :buId', { buId })
      .andWhere('assessment.overall_status IN (:...statuses)', { 
        statuses: [AssessmentStatus.SUBMITTED, AssessmentStatus.IN_REVIEW] 
      })
      .andWhere('assessment.updated_at < :sevenDaysAgo', { sevenDaysAgo })
      .getMany();

    return {
      total_products: totalProducts,
      status_summary: statusCounts,
      risk_distribution: riskDistribution,
      strategic_alerts: strategicAlerts.map(a => ({
        id: a.id,
        product_name: a.product.product_name,
        status: a.overall_status,
        updated_at: a.updated_at,
        days_stuck: Math.floor((new Date().getTime() - a.updated_at.getTime()) / (1000 * 3600 * 24)),
      })),
    };
  }
}
