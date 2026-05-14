import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { AssessmentResponse } from 'src/entities/assessment-response.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { Product } from 'src/entities/product.entity';
import MinioClient from 'src/libraries/minio';

import { AssessmentAttachmentModule } from './assessment-attachment/assessment-attachment.module';
import { AssessmentCommentModule } from './assessment-comment/assessment-comment.module';
import { ProductAssessmentController } from './product-assessment.controller';
import { NotificationModule } from '../notifications/notification.module';
import { CreateAssessmentUseCase } from './usecases/create-assessment.usecase';
import { DuplicateAssessmentUseCase } from './usecases/duplicate-assessment.usecase';
import { ExportAssessmentPdfUseCase } from './usecases/export-assessment-pdf.usecase';
import { GetAssessmentsUseCase } from './usecases/get-assessments.usecase';
import { SaveAssessmentResponsesUseCase } from './usecases/save-assessment-responses.usecase';
import { SubmitAssessmentUseCase } from './usecases/submit-assessment.usecase';
import { UpdateAssessmentUseCase } from './usecases/update-assessment.usecase';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductAssessment,
      AssessmentAuditLog,
      AssessmentResponse,
    ]),
    AssessmentAttachmentModule,
    AssessmentCommentModule,
    NotificationModule,
  ],
  controllers: [ProductAssessmentController],
  providers: [
    CreateAssessmentUseCase,
    GetAssessmentsUseCase,
    UpdateAssessmentUseCase,
    MinioClient,
    SubmitAssessmentUseCase,
    DuplicateAssessmentUseCase,
    ExportAssessmentPdfUseCase,
    SaveAssessmentResponsesUseCase,
  ],
})
export class ProductAssessmentModule {}
