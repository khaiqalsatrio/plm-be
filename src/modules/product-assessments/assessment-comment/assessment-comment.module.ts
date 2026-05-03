import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssessmentComment } from 'src/entities/assessment-comment.entity';

import { AssessmentCommentController } from './assessment-comment.controller';
import { CreateCommentUseCase } from './usecases/comment.usecase';
import { AssessmentCommentGateway } from './assessment-comment.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([AssessmentComment]),
  ],
  controllers: [AssessmentCommentController],
  providers: [CreateCommentUseCase, AssessmentCommentGateway],
})
export class AssessmentCommentModule {}
