import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  HttpCode,
  HttpStatus,
  Param,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { JWT_ACCESS_TOKEN } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { GetBusinessUnitsUseCase } from './usecases/get-business-units.usecase';
import { GetProductCategoriesUseCase } from './usecases/get-product-categories.usecase';
import { GetRiskLevelsUseCase } from './usecases/get-risk-levels.usecase';
import { GetTemplateDetailUseCase } from './usecases/get-template-detail.usecase';
import { GetTemplatesUseCase } from './usecases/get-templates.usecase';
import { CreateBusinessUnitUseCase } from './usecases/create-business-unit.usecase';
import { UpdateBusinessUnitUseCase } from './usecases/update-business-unit.usecase';
import { DeleteBusinessUnitUseCase } from './usecases/delete-business-unit.usecase';
import { BusinessUnitDto } from './dto/master-data.dto';
import { ADMIN } from 'src/common/constant/constant';
import { Roles } from 'src/guards/roles.decorator';

@ApiTags('Ruang Kerja Admin (Data Master)')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@UseGuards(JwtAuthGuard)
@Controller({ version: '1', path: 'master-data' })
export class MasterDataController {
  constructor(
    private readonly getBusinessUnitsUseCase: GetBusinessUnitsUseCase,
    private readonly getProductCategoriesUseCase: GetProductCategoriesUseCase,
    private readonly getTemplatesUseCase: GetTemplatesUseCase,
    private readonly getTemplateDetailUseCase: GetTemplateDetailUseCase,
    private readonly getRiskLevelsUseCase: GetRiskLevelsUseCase,
    private readonly createBusinessUnitUseCase: CreateBusinessUnitUseCase,
    private readonly updateBusinessUnitUseCase: UpdateBusinessUnitUseCase,
    private readonly deleteBusinessUnitUseCase: DeleteBusinessUnitUseCase,
  ) {}

  @Get('business-units')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil Data Unit Bisnis', description: 'Menampilkan daftar unit bisnis yang aktif' })
  async getBusinessUnits(@Res() res): Promise<any> {
    try {
      const data = await this.getBusinessUnitsUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[MasterData] Get Business Units ERROR', error);
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Post('business-units')
  @HttpCode(HttpStatus.CREATED)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Tambah Unit Bisnis', description: 'Menambahkan unit bisnis baru ke dalam sistem' })
  async createBusinessUnit(@Res() res, @Body() dto: BusinessUnitDto): Promise<any> {
    try {
      const logged = res.locals.logged;
      const data = await this.createBusinessUnitUseCase.execute(dto, logged);
      return respond(res, 201, true, MessageHandler.SUC001, data);
    } catch (error) {
      logger.error('[MasterData] Create Business Unit ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Put('business-units/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Ubah Unit Bisnis', description: 'Mengubah data unit bisnis yang sudah ada' })
  async updateBusinessUnit(@Res() res, @Param('id') id: string, @Body() dto: BusinessUnitDto): Promise<any> {
    try {
      const logged = res.locals.logged;
      const data = await this.updateBusinessUnitUseCase.execute(id, dto, logged);
      return respond(res, 200, true, MessageHandler.SUC002, data);
    } catch (error) {
      logger.error('[MasterData] Update Business Unit ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Delete('business-units/:id')
  @HttpCode(HttpStatus.OK)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Hapus Unit Bisnis', description: 'Menghapus (soft delete/hard delete) unit bisnis' })
  async deleteBusinessUnit(@Res() res, @Param('id') id: string): Promise<any> {
    try {
      const logged = res.locals.logged;
      const data = await this.deleteBusinessUnitUseCase.execute(id, logged);
      return respond(res, 200, true, MessageHandler.SUC003, data);
    } catch (error) {
      logger.error('[MasterData] Delete Business Unit ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get('product-categories')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil Kategori Produk', description: 'Menampilkan daftar kategori produk yang tersedia' })
  async getProductCategories(@Res() res): Promise<any> {
    try {
      const data = await this.getProductCategoriesUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[MasterData] Get Product Categories ERROR', error);
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Get('templates')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil Template Aktif', description: 'Menampilkan daftar template assessment yang aktif (Untuk dropdown)' })
  async getTemplates(@Res() res): Promise<any> {
    try {
      const data = await this.getTemplatesUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[MasterData] Get Templates ERROR', error);
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Get('templates/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil Detail Template', description: 'Mendapatkan detail struktur template (Sections, Criteria, Questions)' })
  async getTemplateDetail(@Res() res, @Param('id') id: string): Promise<any> {
    try {
      const data = await this.getTemplateDetailUseCase.execute(id);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[MasterData] Get Template Detail ERROR', error);
      return respond(res, 400, false, error.message || MessageHandler.ERR000);
    }
  }

  @Get('risk-levels')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ambil Tingkat Risiko', description: 'Menampilkan tingkatan risiko (Low, Medium, High)' })
  async getRiskLevels(@Res() res): Promise<any> {
    try {
      const data = await this.getRiskLevelsUseCase.execute();
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[MasterData] Get Risk Levels ERROR', error);
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }
}
