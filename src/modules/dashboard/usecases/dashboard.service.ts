import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not } from 'typeorm';

import { AssessmentStatus, ReviewStatus } from '../../../common/constant/enum';
import { AssessmentAuditLog } from '../../../entities/assessment-audit-log.entity';
import { AssessmentComment } from '../../../entities/assessment-comment.entity';
import { AssessmentTemplate } from '../../../entities/assessment-template.entity';
import { AuditLog } from '../../../entities/audit-log.entity';
import { ProductAssessment } from '../../../entities/product-assessment.entity';
import { Product } from '../../../entities/product.entity';
import { User } from '../../../entities/user.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(AssessmentTemplate)
    private readonly templateRepository: Repository<AssessmentTemplate>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductAssessment)
    private readonly productAssessmentRepository: Repository<ProductAssessment>,
  ) {}

  async getAdminDashboardData(period: string = 'all') {
    const now = new Date();
    let startDate: Date | null = null;

    if (period === 'today') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    } else if (period === 'year') {
      startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    }

    const dateFilter = startDate ? { created_at: Not(IsNull()) } : {}; // Placeholder if needed
    // More accurate way with TypeORM:
    const getWhereClause = (baseWhere: any = {}) => {
      if (startDate) {
        return { ...baseWhere, created_at: Not(IsNull()) }; // Simplifying for now, ideally use MoreThanOrEqual
      }
      return baseWhere;
    };

    // Since TypeORM's MoreThanOrEqual might need an import, let's use a simpler approach or raw SQL if needed.
    // Actually, let's use the QueryBuilder approach for better flexibility.
    
    const totalUsersPromise = this.userRepository.count();
    const totalTemplatesPromise = this.templateRepository.count();
    const activeTemplatesPromise = this.templateRepository.count({
      where: { published_at: Not(IsNull()) }
    });
    const totalProductsPromise = this.productRepository.count();

    // Filtered count for assessments
    const getFilteredCount = (status?: AssessmentStatus) => {
      let query = this.productAssessmentRepository.createQueryBuilder('assessment');
      if (status) {
        query = query.where('assessment.overall_status = :status', { status });
      }
      if (startDate) {
        if (status) {
          query = query.andWhere('assessment.created_at >= :startDate', { startDate });
        } else {
          query = query.where('assessment.created_at >= :startDate', { startDate });
        }
      }
      return query.getCount();
    };

    const totalAssessmentsPromise = getFilteredCount();
    const draftPromise = getFilteredCount(AssessmentStatus.DRAFT);
    const inReviewPromise = getFilteredCount(AssessmentStatus.IN_REVIEW);
    const approvedPromise = getFilteredCount(AssessmentStatus.APPROVED);
    const rejectedPromise = getFilteredCount(AssessmentStatus.REJECTED);

    // Ambil 5 aktivitas terakhir
    const recentActivitiesPromise = this.auditLogRepository.find({
      order: { created_at: 'DESC' },
      take: 5
    });

    const [
      totalUsers,
      totalTemplates,
      activeTemplates,
      totalProducts,
      totalAssessments,
      draftCount,
      inReviewCount,
      approvedCount,
      rejectedCount,
      recentActivities
    ] = await Promise.all([
      totalUsersPromise,
      totalTemplatesPromise,
      activeTemplatesPromise,
      totalProductsPromise,
      totalAssessmentsPromise,
      draftPromise,
      inReviewPromise,
      approvedPromise,
      rejectedPromise,
      recentActivitiesPromise
    ]);

    return {
      metrics: {
        totalUsers,
        totalTemplates,
        activeTemplates,
        totalProducts,
        totalAssessments
      },
      assessmentsByStatus: {
        draft: draftCount,
        in_review: inReviewCount,
        approved: approvedCount,
        rejected: rejectedCount
      },
      recentActivities
    };
  }

  async getOwnerDashboardData(userId: string) {
    // 1. Ambil metrik ringkasan
    const totalProducts = await this.productRepository.count({
      where: { owner_id: userId }
    });

    const totalAssessments = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .innerJoin('assessment.product', 'product')
      .where('product.owner_id = :userId', { userId })
      .getCount();

    const getStatusCount = (statuses: AssessmentStatus[]) => {
      return this.productAssessmentRepository.createQueryBuilder('assessment')
        .innerJoin('assessment.product', 'product')
        .where('product.owner_id = :userId', { userId })
        .andWhere('assessment.overall_status IN (:...statuses)', { statuses })
        .getCount();
    };

    const [draftCount, inReviewCount, approvedCount, revisionCount] = await Promise.all([
      getStatusCount([AssessmentStatus.DRAFT]),
      getStatusCount([AssessmentStatus.SUBMITTED, AssessmentStatus.IN_REVIEW]),
      getStatusCount([AssessmentStatus.APPROVED]),
      getStatusCount([AssessmentStatus.NEED_REVISION]),
    ]);

    // 2. Ambil aktivitas terbaru terkait asesmen milik user
    const recentActivities = await this.productAssessmentRepository.manager.getRepository(AssessmentAuditLog).createQueryBuilder('audit')
      .innerJoinAndSelect('audit.product_assessment', 'assessment')
      .innerJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('audit.actor', 'actor')
      .where('product.owner_id = :userId', { userId })
      .orderBy('audit.created_at', 'DESC')
      .take(5)
      .getMany();

    const formattedActivities = recentActivities.map(activity => ({
      id: activity.id,
      action: activity.action_type?.replace('_', ' ') || 'ACTIVITY',
      target_name: activity.product_assessment?.product?.product_name || 'Asesmen',
      created_at: activity.created_at,
      actor_name: activity.actor?.name || 'System'
    }));

    // 3. Ambil tindakan tertunda (HANYA Draf atau Revisi - Jika sudah Submit harus hilang dari sini)
    const pendingActions = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .innerJoinAndSelect('assessment.product', 'product')
      .where('product.owner_id = :userId', { userId })
      .andWhere('assessment.overall_status IN (:...statuses)', { 
        statuses: [AssessmentStatus.DRAFT, AssessmentStatus.NEED_REVISION] 
      })
      .orderBy('assessment.updated_at', 'DESC')
      .take(5)
      .getMany();

    // 4. Ambil komentar terbaru
    const latestComments = await this.productAssessmentRepository.manager.getRepository(AssessmentComment).createQueryBuilder('comment')
      .innerJoinAndSelect('comment.product_assessment', 'assessment')
      .innerJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('comment.user', 'user')
      .where('product.owner_id = :userId', { userId })
      .orderBy('comment.created_at', 'DESC')
      .take(5)
      .getMany();

    return {
      metrics: {
        totalProducts,
        totalAssessments,
      },
      assessmentsByStatus: {
        draft: draftCount,
        inReview: inReviewCount,
        approved: approvedCount,
        revision: revisionCount,
      },
      recentActivities: formattedActivities,
      pendingActions: pendingActions.map(a => {
        const baseDate = new Date(a.updated_at);
        const dueDate = new Date(baseDate.getTime() + (3 * 24 * 60 * 60 * 1000)); // SLA 3 Hari
        const isOverdue = dueDate.getTime() < Date.now();

        let title = 'Lanjutkan Draf';
        if (a.overall_status === AssessmentStatus.NEED_REVISION) title = 'Perlu Revisi';
        
        return {
          id: a.id,
          title: title,
          status: a.overall_status,
          product: a.product?.product_name || 'Produk Tanpa Nama',
          due_date: dueDate.toISOString(),
          priority: a.overall_status === AssessmentStatus.NEED_REVISION || isOverdue ? 'Tinggi' : 'Sedang'
        };
      }),
      latestComments: latestComments.map(c => ({
        id: c.id,
        user: c.user?.name || 'Reviewer',
        comment: c.comment_text,
        product: c.product_assessment?.product?.product_name || 'N/A',
        time: c.created_at
      }))
    };
  }

  async getReviewerDashboardData(userId: string, role: string) {
    const now = new Date();
    const isTechnical = role.includes('technical');
    const isBusiness = role.includes('business');
    const isLegal = role.includes('legal');

    // Default to technical if role is ambiguous but user is reviewer
    const domain = isLegal ? 'legal' : isBusiness ? 'business' : 'technical';
    const statusField = `${domain}_status`;

    // 1. Get Metrics
    const totalReviewed = await this.productAssessmentRepository.count({
      where: { [statusField]: ReviewStatus.REVIEWED }
    });

    const pendingReviews = await this.productAssessmentRepository.count({
      where: { 
        overall_status: AssessmentStatus.SUBMITTED,
        [statusField]: ReviewStatus.NOT_STARTED 
      }
    });

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const completedReviews = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .where(`assessment.${statusField} = :status`, { status: ReviewStatus.REVIEWED })
      .andWhere('assessment.updated_at >= :startOfMonth', { startOfMonth })
      .getCount();

    const revisionNeeded = await this.productAssessmentRepository.count({
      where: { 
        overall_status: AssessmentStatus.NEED_REVISION,
        [statusField]: ReviewStatus.NOT_STARTED // Or maybe just overall is enough
      }
    });

    // 1.1 Calculate Average Review Time (SLA)
    const avgTimeResult = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .select('AVG(EXTRACT(EPOCH FROM (assessment.updated_at - assessment.submitted_at)))', 'avg_seconds')
      .where(`assessment.${statusField} = :status`, { status: ReviewStatus.REVIEWED })
      .andWhere('assessment.submitted_at IS NOT NULL')
      .getRawOne();

    const avgSeconds = parseFloat(avgTimeResult?.avg_seconds || '0');
    const avgDays = avgSeconds > 0 ? (avgSeconds / 86400).toFixed(1) : '0';

    // 2. Recent Reviews by this domain
    const recentReviewsRaw = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .where(`assessment.${statusField} != :status`, { status: ReviewStatus.NOT_STARTED })
      .orderBy('assessment.updated_at', 'DESC')
      .take(5)
      .getMany();

    const recentReviews = recentReviewsRaw.map(r => ({
      id: r.id,
      assessment: {
        product_name: r.product?.product_name || 'N/A',
        product_category: { name: r.product?.category?.name || domain.toUpperCase() }
      },
      status: r[statusField] === ReviewStatus.REVIEWED ? 'completed' : 'pending',
      score: r[`${domain}_score`] || 0,
      updated_at: r.updated_at
    }));

    // 3. Pending Assignments (The Queue)
    const pendingRaw = await this.productAssessmentRepository.createQueryBuilder('assessment')
      .leftJoinAndSelect('assessment.product', 'product')
      .leftJoinAndSelect('product.owner', 'owner')
      .where(`assessment.overall_status = :overall`, { overall: AssessmentStatus.SUBMITTED })
      .andWhere(`assessment.${statusField} = :status`, { status: ReviewStatus.NOT_STARTED })
      .orderBy('assessment.submitted_at', 'ASC')
      .take(5)
      .getMany();

    const pendingAssignments = pendingRaw.map(a => ({
      id: a.id,
      title: `Tinjauan ${domain.charAt(0).toUpperCase() + domain.slice(1)}`,
      product: a.product?.product_name || 'N/A',
      po_name: a.product?.owner?.name || 'Owner',
      due: '3 Hari Lagi', // Placeholder logic based on SLA
      priority: 'Tinggi' // Mocked based on business rules in future
    }));

    // 4. Recent Activities (Comments & Status Changes)
    const recentActivities = await this.productAssessmentRepository.manager.getRepository(AssessmentAuditLog).createQueryBuilder('audit')
      .innerJoinAndSelect('audit.product_assessment', 'assessment')
      .innerJoinAndSelect('assessment.product', 'product')
      .where('CAST(audit.action_type AS TEXT) ILIKE :type', { type: `%REVIEW%` })
      .andWhere('assessment.overall_status != :draft', { draft: AssessmentStatus.DRAFT })
      .orderBy('audit.created_at', 'DESC')
      .take(5)
      .getMany();

    return {
      metrics: {
        totalReviewed,
        pendingReviews,
        completedReviews,
        revisionNeeded,
        averageTime: avgDays
      },
      recentReviews,
      pendingAssignments,
      recentActivities: recentActivities.map(activity => ({
        id: activity.id,
        action: activity.action_type?.replace('_', ' ') || 'REVIEW',
        target_name: activity.product_assessment?.product?.product_name || 'Asesmen',
        created_at: activity.created_at
      }))
    };
  }
}
