import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class GetProductManagerDashboardStatsUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute(pmId: string, period: string = 'all', startDateParam?: string, endDateParam?: string) {
    const now = new Date();
    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (period === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === 'year') {
      startDate = new Date(now.getFullYear(), 0, 1);
    } else if (period === 'custom' && startDateParam) {
      startDate = new Date(startDateParam);
      if (endDateParam) {
        endDate = new Date(endDateParam);
        endDate.setHours(23, 59, 59, 999); // End of day
      }
    }

    const buildQuery = () => {
      const qb = this.assessmentRepo.createQueryBuilder('assessment')
        .leftJoin('assessment.product', 'product')
        .where('product.product_manager_id = :pmId', { pmId });
        
      if (startDate) {
        qb.andWhere('assessment.created_at >= :startDate', { startDate });
      }
      if (endDate) {
        qb.andWhere('assessment.created_at <= :endDate', { endDate });
      }
      return qb;
    };

    // 1. Key Metrics: Total Assessments
    const totalAssessments = await buildQuery().getCount();

    // 2. Assessment Status Chart Data
    const statusCounts = await buildQuery()
      .select('assessment.overall_status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('assessment.overall_status')
      .getRawMany();

    // 3. Risk Distribution
    const riskDistribution = await buildQuery()
      .select('assessment.overall_risk_level', 'risk')
      .addSelect('COUNT(*)', 'count')
      .groupBy('assessment.overall_risk_level')
      .getRawMany();

    // 4. SLA Alerts (Products stuck in Review > 3 days)
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const slaAlerts = await this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .where('product.product_manager_id = :pmId', { pmId })
      .andWhere('assessment.overall_status = :status', { status: AssessmentStatus.IN_REVIEW })
      .andWhere('assessment.updated_at < :threeDaysAgo', { threeDaysAgo })
      .getMany();

    // 5. High Risk Products count
    const highRiskCount = await buildQuery()
        .andWhere('assessment.overall_risk_level IN (:...risks)', { risks: ['high', 'critical'] })
        .getCount();

    // 6. Monthly Trends (Last 6 Months)
    const trends = await this.assessmentRepo.createQueryBuilder('assessment')
      .leftJoin('assessment.product', 'product')
      .select("TO_CHAR(assessment.created_at, 'Mon')", 'month')
      .addSelect('COUNT(*)', 'count')
      .where('product.product_manager_id = :pmId', { pmId })
      .andWhere('assessment.created_at >= :sixMonthsAgo', { 
        sixMonthsAgo: new Date(now.getFullYear(), now.getMonth() - 5, 1) 
      })
      .groupBy("TO_CHAR(assessment.created_at, 'Mon')")
      .orderBy("MIN(assessment.created_at)", 'ASC')
      .getRawMany();

    return {
      key_metrics: {
        total_assessments: totalAssessments,
        high_risk_products: highRiskCount,
      },
      status_summary: statusCounts.reduce((acc, curr) => {
        acc[curr.status] = parseInt(curr.count);
        return acc;
      }, {}),
      risk_distribution: riskDistribution.map(r => ({
        name: r.risk ? (r.risk.charAt(0).toUpperCase() + r.risk.slice(1)) : 'Unknown',
        value: parseInt(r.count),
        color: r.risk === 'high' || r.risk === 'critical' ? '#ef4444' : r.risk === 'medium' ? '#f59e0b' : '#10b981'
      })),
      trends: trends.map(t => ({
        name: t.month,
        count: parseInt(t.count)
      })),
      sla_alerts: slaAlerts.map(a => ({
        id: a.id,
        product_name: a.product.product_name,
        updated_at: a.updated_at,
        days_stuck: Math.floor((new Date().getTime() - a.updated_at.getTime()) / (1000 * 3600 * 24)),
      }))
    };
  }
}
