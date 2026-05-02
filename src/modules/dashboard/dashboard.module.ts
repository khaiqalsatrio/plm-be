import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../../entities/user.entity';
import { AssessmentTemplate } from '../../entities/assessment-template.entity';
import { AuditLog } from '../../entities/audit-log.entity';
import { Product } from '../../entities/product.entity';
import { ProductAssessment } from '../../entities/product-assessment.entity';

import { DashboardController } from './dashboard.controller';
import { DashboardService } from './usecases/dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      AssessmentTemplate,
      AuditLog,
      Product,
      ProductAssessment
    ])
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
