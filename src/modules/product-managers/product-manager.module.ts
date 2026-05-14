import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssessmentApproval } from 'src/entities/assessment-approval.entity';
import { AssessmentAuditLog } from 'src/entities/assessment-audit-log.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

import { ProductManagerController } from './product-manager.controller';
import { GetAssessmentApprovalDetailUseCase } from './usecases/get-assessment-approval-detail.usecase';
import { GetPMDashboardSummaryUseCase } from './usecases/get-pm-dashboard-summary.usecase';
import { GetProductManagerDashboardStatsUseCase } from './usecases/get-product-manager-dashboard-stats.usecase';
import { GetProductManagerQueueUseCase } from './usecases/get-product-manager-queue.usecase';
import { NotificationModule } from '../notifications/notification.module';
import { SubmitFinalDecisionUseCase } from './usecases/submit-final-decision.usecase';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductAssessment,
      AssessmentApproval,
      AssessmentAuditLog,
    ]),
    NotificationModule,
  ],
  controllers: [ProductManagerController],
  providers: [
    GetProductManagerQueueUseCase,
    GetAssessmentApprovalDetailUseCase,
    GetProductManagerDashboardStatsUseCase,
    SubmitFinalDecisionUseCase,
    GetPMDashboardSummaryUseCase,
  ],
})
export class ProductManagerModule {}
