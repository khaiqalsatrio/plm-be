import { Controller, Get, Post, Body, Param, UseGuards, Res, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { JWT_ACCESS_TOKEN, PRODUCT_OWNER, REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER } from 'src/common/constant/constant';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import { respond } from 'src/libraries/respond';

import { CreateCommentUseCase } from './usecases/comment.usecase';

@ApiTags('Assessment Comments')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'product-assessments/:assessmentId/comments' })
export class AssessmentCommentController {
  constructor(private readonly commentUseCase: CreateCommentUseCase) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER, REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER)
  async create(@Res() res, @Param('assessmentId') assessmentId: string, @Body() dto: { text: string; parentId?: string }) {
    try {
      const logged = res.locals.logged;
      const result = await this.commentUseCase.execute(assessmentId, dto.text, logged, dto.parentId);
      return respond(res, HttpStatus.CREATED, true, 'Komentar berhasil dikirim', result);
    } catch (error) {
      return respond(res, HttpStatus.BAD_REQUEST, false, error.message);
    }
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(PRODUCT_OWNER, REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER)
  async findAll(@Res() res, @Param('assessmentId') assessmentId: string) {
    try {
      const result = await this.commentUseCase.findAll(assessmentId);
      return respond(res, HttpStatus.OK, true, 'Daftar komentar berhasil diambil', result);
    } catch (error) {
      return respond(res, HttpStatus.BAD_REQUEST, false, error.message);
    }
  }
}
