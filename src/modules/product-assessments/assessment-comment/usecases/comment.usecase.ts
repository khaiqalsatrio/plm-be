import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentComment } from 'src/entities/assessment-comment.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { CreateNotificationUseCase } from 'src/modules/notifications/usecases/create-notification.usecase';

@Injectable()
export class CreateCommentUseCase {
  constructor(
    @InjectRepository(AssessmentComment)
    private readonly commentRepo: Repository<AssessmentComment>,
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    private readonly createNotificationUseCase: CreateNotificationUseCase,
  ) {}

  async execute(assessmentId: string, text: string, logged: any, parentId?: string) {
    const comment = new AssessmentComment();
    comment.assessment_id = assessmentId;
    comment.comment_text = text;
    comment.created_id = logged.id; // From BaseEntity
    comment.parent_comment_id = parentId;
    
    const savedComment = await this.commentRepo.save(comment);

    // Trigger Notification for PO
    try {
      const assessment = await this.assessmentRepo.findOne({
        where: { id: assessmentId },
        relations: ['product']
      });

      if (assessment && assessment.product?.owner_id && assessment.product.owner_id !== logged.id) {
        await this.createNotificationUseCase.execute({
          title: 'Komentar Baru',
          message: `Ada komentar baru pada asesmen produk ${assessment.product.product_name}`,
          icon: 'MessageSquare',
          type: 'INFO',
          category: 'COMMENT',
          url: `/owner/assessments/${assessmentId}?tab=comments`,
          user_id: assessment.product.owner_id,
          is_read: 0
        }, logged);
      }
    } catch (error) {
      console.error('[Notification Trigger] Failed to send comment notification', error);
    }

    return savedComment;
  }

  async findAll(assessmentId: string) {
    return await this.commentRepo.find({
      where: { assessment_id: assessmentId },
      relations: ['user'],
      order: { created_at: 'ASC' },
    });
  }
}
