import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentComment } from 'src/entities/assessment-comment.entity';

@Injectable()
export class CreateCommentUseCase {
  constructor(
    @InjectRepository(AssessmentComment)
    private readonly commentRepo: Repository<AssessmentComment>,
  ) {}

  async execute(assessmentId: string, text: string, logged: AuthenticatedUser, parentId?: string) {
    const comment = new AssessmentComment();
    comment.assessment_id = assessmentId;
    comment.comment_text = text;
    (comment as any).created_id = logged.id; // Manual mapping since entity uses created_id in JoinColumn but doesn't expose field
    comment.parent_comment_id = parentId;
    
    return await this.commentRepo.save(comment);
  }

  async findAll(assessmentId: string) {
    return await this.commentRepo.find({
      where: { assessment_id: assessmentId },
      relations: ['user'],
      order: { created_at: 'ASC' },
    });
  }
}
