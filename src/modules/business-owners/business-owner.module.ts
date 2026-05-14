import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { AssessmentApproval } from 'src/entities/assessment-approval.entity';

import { BusinessOwnerController } from './business-owner.controller';
import { GetBusinessOwnerAssessmentDetailUseCase } from './usecases/get-business-owner-assessment-detail.usecase';
import { GetBusinessOwnerDashboardStatsUseCase } from './usecases/get-business-owner-dashboard-stats.usecase';
import { GetBusinessOwnerQueueUseCase } from './usecases/get-business-owner-queue.usecase';
import { ApproveBusinessOwnerAssessmentUseCase } from './usecases/approve-business-owner-assessment.usecase';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductAssessment,
      AssessmentApproval,
    ]),
  ],
  controllers: [BusinessOwnerController],
  providers: [
    GetBusinessOwnerQueueUseCase,
    GetBusinessOwnerAssessmentDetailUseCase,
    GetBusinessOwnerDashboardStatsUseCase,
    ApproveBusinessOwnerAssessmentUseCase,
  ],
})
export class BusinessOwnerModule {}
