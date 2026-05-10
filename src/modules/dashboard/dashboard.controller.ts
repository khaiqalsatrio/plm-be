import { Controller, Get, UseGuards, HttpCode, HttpStatus, Res, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiQuery } from '@nestjs/swagger';

import { ADMIN } from 'src/common/constant/constant';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { LoggedDto } from 'src/common/dtos/logged.dto';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { DashboardService } from './usecases/dashboard.service';

@ApiTags('Statistik & Dashboard')
@ApiBearerAuth('access-token')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('admin')
  @HttpCode(HttpStatus.OK)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Dashboard Admin', description: 'Mendapatkan data statistik agregat untuk dashboard Admin (dengan filter periode)' })
  @ApiQuery({ name: 'period', required: false, enum: ['all', 'today', 'week', 'month', 'year'] })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getAdminDashboard(@Res() res, @Query('period') period: string = 'all') {
    try {
      const data = await this.dashboardService.getAdminDashboardData(period);
      return respond(res, 200, true, 'Dashboard data retrieved successfully', data);
    } catch (error) {
      logger.error('[DASHBOARD] ERROR', error);
      return respond(res, 500, false, error.message || 'Internal Server Error');
    }
  }

  @Get('owner')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dashboard Product Owner', description: 'Mendapatkan data statistik ringkasan assessment milik PO' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getOwnerDashboard(@Res() res, @CurrentUser() logged: LoggedDto) {
    try {
      const data = await this.dashboardService.getOwnerDashboardData(logged.id);
      return respond(res, 200, true, 'Dashboard data retrieved successfully', data);
    } catch (error) {
      logger.error('[DASHBOARD] ERROR', error);
      return respond(res, 500, false, error.message || 'Internal Server Error');
    }
  }

  @Get('reviewer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dashboard Reviewer', description: 'Mendapatkan data antrean dan progres review untuk Technical/Legal/Business Reviewer' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getReviewerDashboard(@Res() res, @CurrentUser() logged: LoggedDto) {
    try {
      const data = await this.dashboardService.getReviewerDashboardData(logged.id, logged.role.toString());
      return respond(res, 200, true, 'Dashboard data retrieved successfully', data);
    } catch (error) {
      logger.error('[DASHBOARD] ERROR', error);
      return respond(res, 500, false, error.message || 'Internal Server Error');
    }
  }
}
