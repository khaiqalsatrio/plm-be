import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Res,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JWT_ACCESS_TOKEN, ADMIN, PRODUCT_OWNER } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { CreateTemplateDto, UpdateTemplateDto } from './dto/assessment-template.dto';
import { CreateTemplateUseCase } from './usecases/create-template.usecase';
import { GetTemplateDetailUseCase } from './usecases/get-template-detail.usecase';
import { GetTemplateListUseCase } from './usecases/get-template-list.usecase';
import { PublishTemplateUseCase } from './usecases/publish-template.usecase';
import { ToggleTemplateStatusUseCase } from './usecases/toggle-template-status.usecase';
import { UpdateTemplateUseCase } from './usecases/update-template.usecase';

@ApiTags('Ruang Kerja Admin (Template)')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'assessment-templates' })
export class AssessmentTemplateController {
  constructor(
    private readonly createUseCase: CreateTemplateUseCase,
    private readonly getListUseCase: GetTemplateListUseCase,
    private readonly getDetailUseCase: GetTemplateDetailUseCase,
    private readonly updateUseCase: UpdateTemplateUseCase,
    private readonly publishUseCase: PublishTemplateUseCase,
    private readonly toggleStatusUseCase: ToggleTemplateStatusUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Tambah Template', description: 'Membuat template assessment baru beserta struktur section dan kuesionernya' })
  @ApiResponse({ status: 201, description: 'Template berhasil dibuat' })
  async create(@Res() res, @Body() dto: CreateTemplateDto) {
    try {
      const logged = res.locals.logged;
      const data = await this.createUseCase.execute(dto, logged);
      return respond(res, 201, true, MessageHandler.SUC001, data);
    } catch (error) {
      logger.error('[AssessmentTemplate] CREATE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN, PRODUCT_OWNER)
  @ApiOperation({ summary: 'Daftar Template', description: 'Mendapatkan semua daftar template assessment' })
  async findAll(@Res() res) {
    try {
      const data = await this.getListUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[AssessmentTemplate] FIND ALL ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN, PRODUCT_OWNER)
  @ApiOperation({ summary: 'Detail Template', description: 'Mendapatkan detail template assessment berdasarkan ID' })
  async findOne(@Res() res, @Param('id') id: string) {
    try {
      const data = await this.getDetailUseCase.execute(id);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[AssessmentTemplate] FIND ONE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Ubah Template', description: 'Memperbarui template assessment (Otomatis naik versi jika sudah dipublish)' })
  @ApiResponse({ status: 200, description: 'Template berhasil diperbarui atau di-clone ke versi baru' })
  async update(@Res() res, @Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    try {
      const logged = res.locals.logged;
      const data = await this.updateUseCase.execute(id, dto, logged);
      return respond(res, 200, true, MessageHandler.SUC002, data);
    } catch (error) {
      logger.error('[AssessmentTemplate] UPDATE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Publikasi Template', description: 'Mempublikasikan template agar bisa mulai digunakan oleh Product Owner' })
  async publish(@Res() res, @Param('id') id: string) {
    try {
      const logged = res.locals.logged;
      const data = await this.publishUseCase.execute(id, logged);
      return respond(res, 200, true, 'Template berhasil dipublikasi', data);
    } catch (error) {
      logger.error('[AssessmentTemplate] PUBLISH ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }
  @Patch(':id/toggle-status')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Aktifkan/Nonaktifkan Template', description: 'Mengaktifkan atau menonaktifkan template assessment' })
  async toggleStatus(@Res() res, @Param('id') id: string) {
    try {
      const logged = res.locals.logged;
      const data = await this.toggleStatusUseCase.execute(id, logged);
      return respond(res, 200, true, 'Status template berhasil diperbarui', data);
    } catch (error) {
      logger.error('[AssessmentTemplate] TOGGLE STATUS ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }
}
