import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { Repository } from 'typeorm';

import { LoggedDto } from 'src/common/dtos/logged.dto';
import MinioClient from 'src/libraries/minio';

@Injectable()
export class GetAssessmentsUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly repository: Repository<ProductAssessment>,
    private readonly minioClient: MinioClient,
  ) {}

  async paginate(page: number, limit: number, logged: LoggedDto, status?: string) {
    const take = Number(limit) || 10;
    const currentPage = Number(page) || 1;
    const skip = (currentPage - 1) * take;

    const queryBuilder = this.repository.createQueryBuilder('pa')
      .leftJoinAndSelect('pa.product', 'product')
      .leftJoinAndSelect('product.owner', 'owner')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.business_unit', 'bu')
      .leftJoinAndSelect('pa.reviews', 'reviews');

    // Filter by role
    const isOwner = logged.role === 'product_owner';
    const isInternal = ['approver', 'product_manager', 'business_owner', 'technical_reviewer', 'legal_reviewer', 'business_reviewer'].includes(logged.role);

    if (isOwner) {
      queryBuilder.where('product.owner_id = :ownerId', { ownerId: logged.id });
    } else if (isInternal) {
      // Internal roles can see assessments that are submitted or in review
      // For Approvers, they primarily care about 'submitted' (ready for decision)
      queryBuilder.where('pa.overall_status IN (:...statuses)', { 
        statuses: ['submitted', 'in_review', 'approved', 'rejected'] 
      });
    }

    if (status) {
      const statusArray = Array.isArray(status) 
        ? status 
        : String(status).split(',').map(s => s.trim()).filter(s => !!s);
      
      if (statusArray.length > 0) {
        queryBuilder.andWhere('pa.overall_status IN (:...filteredStatuses)', { filteredStatuses: statusArray });
      }
    }

    const [data, total] = await queryBuilder
      .orderBy('pa.created_at', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    // Summary counts for dashboard
    const countQuery = this.repository.createQueryBuilder('pa')
      .leftJoin('pa.product', 'product')
      .select('pa.overall_status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('pa.overall_status');

    if (isOwner) {
      countQuery.where('product.owner_id = :ownerId', { ownerId: logged.id });
    } else if (isInternal) {
      countQuery.where('pa.overall_status IN (:...statuses)', { 
        statuses: ['submitted', 'in_review', 'approved', 'rejected'] 
      });
    }

    const counts = await countQuery.getRawMany();

    const summary: any = { total };
    counts.forEach((c) => {
      summary[c.status] = parseInt(c.count);
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        summary,
      },
    };
  }

  async findOne(id: string, logged: LoggedDto) {
    const data = await this.repository.findOne({
      where: { id },
      relations: [
        'product',
        'product.category',
        'product.business_unit',
        'product.owner',
        'responses',
        'reviews',
        'approvals',
        'attachments',
        'comments',
        'audit_logs',
        'audit_logs.actor',
      ],
    });

    if (!data) {
      throw new Error('Assessment tidak ditemukan');
    }

    // Sort audit logs by newest first
    if (data.audit_logs) {
      data.audit_logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    // Security check: owner, reviewers, or approvers can see
    const isOwner = data.product.owner_id === logged.id;
    const isReviewerOrApprover = ['reviewer', 'technical_reviewer', 'legal_reviewer', 'business_reviewer', 'approver', 'product_manager', 'business_owner'].includes(logged.role);
    
    if (!isOwner && !isReviewerOrApprover) {
       throw new Error('Anda tidak memiliki akses ke assessment ini');
    }

    // Enrich attachments with presigned URLs based on SPEC access control
    if (data.attachments && data.attachments.length > 0) {
      const allowedLegalRoles = ['legal_reviewer', 'approver', 'senior_approver', 'management', 'final_validation'];
      
      data.attachments = await Promise.all(data.attachments.map(async (attachment) => {
        // Check permissions for private files
        const canAccess = !attachment.is_private || allowedLegalRoles.includes(logged.role);
        
        if (!canAccess) {
          return {
            ...attachment,
            download_url: null // Access denied for this specific user
          };
        }

        const objectName = attachment.file_url.split('/').pop();
        const presignedUrl = await this.minioClient.getPresignedUrl(
          attachment.bucket, 
          objectName, 
          3600
        );
        return {
          ...attachment,
          download_url: presignedUrl
        };
      })) as any;
    }

    return data;
  }
}
