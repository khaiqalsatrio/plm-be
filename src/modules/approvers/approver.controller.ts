import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { APPROVER, JWT_ACCESS_TOKEN } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import { PaginateDto } from 'src/libraries/common/search.dto';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { SubmitFinalValidationDto } from './dto/approver.dto';
import { GetApproverAssessmentDetailUseCase } from './usecases/get-approver-assessment-detail.usecase';
import { GetApproverQueueUseCase } from './usecases/get-approver-queue.usecase';
import { GetApproverStatsUseCase } from './usecases/get-approver-stats.usecase';
import { SubmitFinalValidationUseCase } from './usecases/submit-final-validation.usecase';
import { GetApproverHistoryUseCase } from './usecases/get-approver-history.usecase';

@ApiTags('Ruang Kerja Approver')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'approvers' })
export class ApproverController {
  constructor(
    private readonly getQueueUseCase: GetApproverQueueUseCase,
    private readonly getDetailUseCase: GetApproverAssessmentDetailUseCase,
    private readonly submitValidationUseCase: SubmitFinalValidationUseCase,
    private readonly getStatsUseCase: GetApproverStatsUseCase,
    private readonly getHistoryUseCase: GetApproverHistoryUseCase,
  ) {}

  @Get('dashboard-stats')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(APPROVER)
  @ApiOperation({ summary: 'Statistik Dashboard Approver', description: 'Mendapatkan data ringkasan untuk dashboard utama' })
  async getStats(@Res() res) {
    try {
      const data = await this.getStatsUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[Approver] GET STATS ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get('queue')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(APPROVER)
  @ApiOperation({ summary: 'Daftar Antrean Approver', description: 'Menampilkan daftar assessment yang menunggu validasi akhir sistem' })
  async getQueue(@Res() res, @Query() query: PaginateDto) {
    try {
      const result = await this.getQueueUseCase.execute(query.page || 1, query.limit || 10, query.search, query.risk_level);
      return respond(res, 200, true, MessageHandler.SUC000, result.data, result.meta);
    } catch (error) {
      logger.error('[Approver] GET QUEUE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get('assessment/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(APPROVER)
  @ApiOperation({ summary: 'Detail Approver', description: 'Mendapatkan detail dokumen final untuk diverifikasi (termasuk tanda tangan BO)' })
  async getDetail(@Res() res, @Param('id') id: string) {
    try {
      const data = await this.getDetailUseCase.execute(id);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[Approver] GET DETAIL ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post('assessment/:id/validate')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(APPROVER)
  @ApiOperation({ summary: 'Submit Validasi Akhir', description: 'Memvalidasi kelengkapan dokumen dan menutup siklus assessment (System Approve)' })
  async submitValidation(@Res() res, @Param('id') id: string, @Body() dto: SubmitFinalValidationDto) {
    try {
      const logged = res.locals.logged;
      const result = await this.submitValidationUseCase.execute(id, dto, logged);
      return respond(res, 200, true, result.message, result.status);
    } catch (error) {
      logger.error('[Approver] SUBMIT VALIDATION ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get('history')
  @ApiOperation({ summary: 'Riwayat Validasi Approver', description: 'Menampilkan daftar assessment yang sudah mendapatkan keputusan final' })
  async getHistory(@Res() res, @Query() query: PaginateDto) {
    try {
      const result = await this.getHistoryUseCase.execute(query.page || 1, query.limit || 10, query.search);
      return respond(res, 200, true, MessageHandler.SUC000, result.data, result.meta);
    } catch (error) {
      logger.error('[Approver] GET HISTORY ERROR', error);
      return respond(res, 500, false, MessageHandler.ERR001);
    }
  }
}
