import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus } from 'src/common/constant/enum';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class GetApproverStatsUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute() {
    // 1. Get Pending Decisions (IN_REVIEW)
    const pendingCount = await this.assessmentRepo.count({
      where: { overall_status: AssessmentStatus.IN_REVIEW },
    });

    // 2. Get Total Approved
    const approvedCount = await this.assessmentRepo.count({
      where: { overall_status: AssessmentStatus.APPROVED },
    });

    // 3. Get Total Rejected
    const rejectedCount = await this.assessmentRepo.count({
      where: { overall_status: AssessmentStatus.REJECTED },
    });

    // 4. Get Recent Pending Tasks (top 3)
    const recentTasks = await this.assessmentRepo.find({
      where: { overall_status: AssessmentStatus.IN_REVIEW },
      relations: ['product', 'product.owner'],
      order: { updated_at: 'DESC' },
      take: 3,
    });

    // 5. Calculate SLA (Batas Kritis > 48h, Segera Hadir <= 48h)
    const now = new Date();
    const fortyEightHoursAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));

    const allPending = await this.assessmentRepo.find({
      where: { overall_status: AssessmentStatus.IN_REVIEW },
      select: ['updated_at'],
    });

    const criticalDue = allPending.filter(task => new Date(task.updated_at) < fortyEightHoursAgo).length;
    const comingSoon = allPending.length - criticalDue;

    // Calculate Success Rate (Approved / Total Finished)
    const totalFinished = approvedCount + rejectedCount;
    const successRate = totalFinished > 0 ? Math.round((approvedCount / totalFinished) * 100) : 100;

    return {
      stats: {
        pending_decisions: pendingCount,
        total_approved: approvedCount,
        total_rejected: rejectedCount,
        success_rate: `${successRate}%`,
        avg_decision_time: '4.2h',
        sla: {
          critical_due: criticalDue,
          coming_soon: comingSoon,
        },
      },
      recent_tasks: recentTasks.map(task => ({
        id: task.id,
        product: task.product?.product_name || 'Unnamed Product',
        owner: task.product?.owner?.name || 'Unknown',
        score: task.total_score,
        risk: task.total_score >= 70 ? 'Low' : task.total_score >= 40 ? 'Medium' : 'High',
      })),
    };
  }
}
