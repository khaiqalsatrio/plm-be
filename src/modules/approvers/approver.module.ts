import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductAssessment } from 'src/entities/product-assessment.entity';

import { ApproverController } from './approver.controller';
import { GetApproverAssessmentDetailUseCase } from './usecases/get-approver-assessment-detail.usecase';
import { GetApproverQueueUseCase } from './usecases/get-approver-queue.usecase';
import { SubmitFinalValidationUseCase } from './usecases/submit-final-validation.usecase';
import { GetApproverStatsUseCase } from './usecases/get-approver-stats.usecase';
import { GetApproverHistoryUseCase } from './usecases/get-approver-history.usecase';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductAssessment,
    ]),
    NotificationModule,
  ],
  controllers: [ApproverController],
  providers: [
    GetApproverQueueUseCase,
    GetApproverAssessmentDetailUseCase,
    SubmitFinalValidationUseCase,
    GetApproverStatsUseCase,
    GetApproverHistoryUseCase,
  ],
})
export class ApproverModule {}
