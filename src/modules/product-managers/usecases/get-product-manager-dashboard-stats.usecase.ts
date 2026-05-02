import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, ReviewStatus } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class GetProductManagerDashboardStatsUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute() {
    // 1. Key Metrics: Total Assessments
    const totalAssessments = await this.assessmentRepo.count();

    // 2. Assessment Status Chart Data
    const statusCounts = await this.assessmentRepo.createQueryBuilder('assessment')
      .select('assessment.overall_status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('assessment.overall_status')
      .getRawMany();

    // 3. Risk Distribution
    const riskDistribution = await this.assessmentRepo.createQueryBuilder('assessment')
      .select('assessment.overall_risk_level', 'risk')
      .addSelect('COUNT(*)', 'count')
      .groupBy('assessment.overall_risk_level')
      .getRawMany();

    // 4. SLA Alerts (Products stuck in Review > 3 days)
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const slaAlerts = await this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .where('assessment.overall_status = :status', { status: AssessmentStatus.IN_REVIEW })
      .andWhere('assessment.updated_at < :threeDaysAgo', { threeDaysAgo })
      .getMany();

    // 5. High Risk Products count
    const highRiskCount = await this.assessmentRepo.createQueryBuilder('assessment')
        .where('assessment.overall_risk_level IN (:...risks)', { risks: ['high', 'critical'] })
        .getCount();

    return {
      key_metrics: {
        total_assessments: totalAssessments,
        high_risk_products: highRiskCount,
      },
      status_summary: statusCounts.reduce((acc, curr) => {
        acc[curr.status] = parseInt(curr.count);
        return acc;
      }, {}),
      risk_distribution: riskDistribution,
      sla_alerts: slaAlerts.map(a => ({
        id: a.id,
        product_name: a.product.product_name,
        updated_at: a.updated_at,
        days_stuck: Math.floor((new Date().getTime() - a.updated_at.getTime()) / (1000 * 3600 * 24)),
      }))
    };
  }
}
