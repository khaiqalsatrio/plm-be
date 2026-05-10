import { Controller, Get, HttpCode, HttpStatus, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

import { ADMIN, JWT_ACCESS_TOKEN } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { AuditLogService } from './audit-log.service';

@ApiTags('Ruang Kerja Admin (Audit Log)')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'audit-logs' })
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Ambil Daftar Audit Log', description: 'Mendapatkan daftar log aktivitas (Audit Trail)' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'search', required: false, description: 'Cari berdasarkan user_name atau entity_name' })
  @ApiQuery({ name: 'action', required: false, description: 'Filter berdasarkan aksi (CREATE, UPDATE, DELETE, LOGIN)' })
  @ApiQuery({ name: 'entity', required: false, description: 'Filter berdasarkan nama entitas' })
  @ApiResponse({ status: 200, description: 'Daftar log berhasil diambil' })
  async findAll(
    @Res() res, 
    @Query('page') page: number, 
    @Query('limit') limit: number, 
    @Query('search') search: string,
    @Query('action') action: string,
    @Query('entity') entity: string,
  ) {
    try {
      const data = await this.auditLogService.findAll(page || 1, limit || 10, search, action, entity);
      return respond(res, 200, true, MessageHandler.SUC000, {
        list: data.data,
        meta: data.meta
      });
    } catch (error) {
      logger.error('[AuditLog] FIND ALL ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Ambil Detail Audit Log', description: 'Mendapatkan detail spesifik sebuah log aktivitas' })
  @ApiResponse({ status: 200, description: 'Detail log berhasil diambil' })
  @ApiResponse({ status: 404, description: 'Log tidak ditemukan' })
  async findOne(@Res() res, @Param('id') id: string) {
    try {
      const data = await this.auditLogService.findOne(id);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[AuditLog] FIND ONE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }
}
