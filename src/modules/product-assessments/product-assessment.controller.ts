import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { JWT_ACCESS_TOKEN, PRODUCT_OWNER, TECHNICAL_REVIEWER, LEGAL_REVIEWER, BUSINESS_REVIEWER, REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import { PaginateDto } from 'src/libraries/common/search.dto';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { CreateProductAssessmentDto, UpdateProductAssessmentDto, DuplicateProductAssessmentDto } from './dto/product-assessment.dto';
import { SaveAssessmentResponsesDto } from './dto/assessment-response.dto';
import { CreateAssessmentUseCase } from './usecases/create-assessment.usecase';
import { DuplicateAssessmentUseCase } from './usecases/duplicate-assessment.usecase';
import { ExportAssessmentPdfUseCase } from './usecases/export-assessment-pdf.usecase';
import { GetAssessmentsUseCase } from './usecases/get-assessments.usecase';
import { SubmitAssessmentUseCase } from './usecases/submit-assessment.usecase';
import { UpdateAssessmentUseCase } from './usecases/update-assessment.usecase';
import { SaveAssessmentResponsesUseCase } from './usecases/save-assessment-responses.usecase';

@ApiTags('Ruang Kerja Product Owner')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'product-assessments' })
export class ProductAssessmentController {
  constructor(
    private readonly createUseCase: CreateAssessmentUseCase,
    private readonly getUseCase: GetAssessmentsUseCase,
    private readonly updateUseCase: UpdateAssessmentUseCase,
    private readonly submitUseCase: SubmitAssessmentUseCase,
    private readonly duplicateUseCase: DuplicateAssessmentUseCase,
    private readonly exportPdfUseCase: ExportAssessmentPdfUseCase,
    private readonly saveResponsesUseCase: SaveAssessmentResponsesUseCase,
  ) {}

  @Get(':id/export-pdf')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ekspor PDF Assessment', description: 'Mengunduh laporan assessment dalam format PDF' })
  async exportPdf(@Res() res, @Param('id') id: string) {
    logger.log(`[ProductAssessment] EXPORT PDF REQUESTED FOR ID: ${id}`);
    try {
      const logged = res.locals.logged;
      const doc = await this.exportPdfUseCase.execute(id, logged);
      
      const filename = `assessment-${id.substring(0, 8)}.pdf`;
      
      // MANUALLY SET CORS HEADERS (Crucial for streaming)
      res.raw.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
      res.raw.setHeader('Access-Control-Allow-Credentials', 'true');
      res.raw.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
      
      // Set headers using Fastify response object
      res.raw.setHeader('Content-Type', 'application/pdf');
      res.raw.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      
      // Pipe the PDF document to the Fastify raw response stream
      doc.pipe(res.raw);
    } catch (error) {
      logger.error(`[ProductAssessment] EXPORT PDF ERROR FOR ID: ${id}`, error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER)
  @ApiOperation({ summary: 'Buat Draft Assessment', description: 'Membuat assessment baru berstatus DRAFT' })
  async create(@Res() res, @Body() dto: CreateProductAssessmentDto) {
    try {
      const logged = res.locals.logged;
      const data = await this.createUseCase.execute(dto, logged);
      return respond(res, 201, true, MessageHandler.SUC001, data);
    } catch (error) {
      logger.error('[ProductAssessment] CREATE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER, TECHNICAL_REVIEWER, LEGAL_REVIEWER, BUSINESS_REVIEWER)
  @ApiOperation({ summary: 'Daftar Assessment', description: 'Menampilkan daftar assessment dengan paginasi dan filter' })
  async findAll(@Res() res, @Query() query: PaginateDto & { status?: string }) {
    try {
      const logged = res.locals.logged;
      const result = await this.getUseCase.paginate(query.page, query.limit, logged, query.status);
      return respond(res, 200, true, MessageHandler.SUC000, result.data, result.meta);
    } catch (error) {
      logger.error('[ProductAssessment] FIND ALL ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER, TECHNICAL_REVIEWER, LEGAL_REVIEWER, BUSINESS_REVIEWER, REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER)
  @ApiOperation({ summary: 'Detail Assessment', description: 'Mendapatkan detail assessment lengkap beserta review' })
  async findOne(@Res() res, @Param('id', ParseUUIDPipe) id: string) {
    try {
      const logged = res.locals.logged;
      const data = await this.getUseCase.findOne(id, logged);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[ProductAssessment] FIND ONE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER)
  @ApiOperation({ summary: 'Update Draft Assessment', description: 'Menyimpan perubahan pada assessment (termasuk jawaban kuesioner)' })
  async update(@Res() res, @Param('id') id: string, @Body() dto: UpdateProductAssessmentDto) {
    try {
      const logged = res.locals.logged;
      const data = await this.updateUseCase.execute(id, dto, logged);
      return respond(res, 200, true, MessageHandler.SUC002, data);
    } catch (error) {
      logger.error('[ProductAssessment] UPDATE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER)
  @ApiOperation({ summary: 'Submit Assessment', description: 'Submit assessment untuk memulai proses review (Status menjadi submitted)' })
  async submit(@Res() res, @Param('id') id: string) {
    try {
      const logged = res.locals.logged;
      const data = await this.submitUseCase.execute(id, logged);
      return respond(res, 200, true, 'Assessment berhasil di-submit', data);
    } catch (error) {
      logger.error('[ProductAssessment] SUBMIT ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post('duplicate')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER)
  @ApiOperation({ summary: 'Duplikasi Assessment', description: 'Menduplikasi assessment lama untuk mempercepat pengisian' })
  async duplicate(@Res() res, @Body() dto: DuplicateProductAssessmentDto) {
    try {
      const logged = res.locals.logged;
      const data = await this.duplicateUseCase.execute(dto, logged);
      return respond(res, 201, true, 'Assessment berhasil diduplikasi', data);
    } catch (error) {
      logger.error('[ProductAssessment] DUPLICATE ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Post(':id/responses')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER, BUSINESS_OWNER, APPROVER, PRODUCT_MANAGER, TECHNICAL_REVIEWER, LEGAL_REVIEWER, BUSINESS_REVIEWER)
  @ApiOperation({ summary: 'Simpan Jawaban Kuesioner', description: 'Menyimpan atau memperbarui jawaban kuesioner dari Product Owner' })
  async saveResponses(@Res() res, @Param('id') id: string, @Body() dto: SaveAssessmentResponsesDto) {
    logger.log(`[ProductAssessment] SAVE RESPONSES REQUESTED FOR ID: ${id}`);
    try {
      const logged = res.locals.logged;
      const data = await this.saveResponsesUseCase.execute(id, dto, logged);
      return respond(res, 200, true, 'Jawaban kuesioner berhasil disimpan', data);
    } catch (error) {
      logger.error(`[ProductAssessment] SAVE RESPONSES ERROR FOR ID: ${id}`, error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }
}
