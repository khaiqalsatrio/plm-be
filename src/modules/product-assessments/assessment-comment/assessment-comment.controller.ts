import { Controller, Get, Post, Body, Param, UseGuards, Res, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { JWT_ACCESS_TOKEN, ADMIN, PRODUCT_OWNER, REVIEWER, TECHNICAL_REVIEWER, BUSINESS_REVIEWER, LEGAL_REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER } from 'src/common/constant/constant';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import { respond } from 'src/libraries/respond';

import { CreateCommentUseCase } from './usecases/comment.usecase';

@ApiTags('Assessment Comments')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'product-assessments' })
export class AssessmentCommentController {
  private readonly logger = new Logger(AssessmentCommentController.name);

  constructor(private readonly commentUseCase: CreateCommentUseCase) {}

  @Post(':assessmentId/comments')
  @UseGuards(RolesGuard)
  @Roles(ADMIN, PRODUCT_OWNER, REVIEWER, TECHNICAL_REVIEWER, BUSINESS_REVIEWER, LEGAL_REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER)
  async create(@Res() res, @Param('assessmentId') assessmentId: string, @Body() dto: { text: string; parentId?: string }) {
    try {
      const logged = res.locals.logged;
      this.logger.log(`Creating comment for assessment ${assessmentId} by user ${logged.id}`);
      const result = await this.commentUseCase.execute(assessmentId, dto.text, logged, dto.parentId);
      return respond(res, HttpStatus.CREATED, true, 'Komentar berhasil dikirim', result);
    } catch (error) {
      this.logger.error(`Failed to create comment: ${error.message}`, error.stack);
      return respond(res, HttpStatus.BAD_REQUEST, false, error.message);
    }
  }

  @Get(':assessmentId/comments')
  @UseGuards(RolesGuard)
  @Roles(ADMIN, PRODUCT_OWNER, REVIEWER, TECHNICAL_REVIEWER, BUSINESS_REVIEWER, LEGAL_REVIEWER, APPROVER, PRODUCT_MANAGER, BUSINESS_OWNER)
  async findAll(@Res() res, @Param('assessmentId') assessmentId: string) {
    try {
      this.logger.log(`Fetching comments for assessment ${assessmentId}`);
      const result = await this.commentUseCase.findAll(assessmentId);
      return respond(res, HttpStatus.OK, true, 'Daftar komentar berhasil diambil', result);
    } catch (error) {
      this.logger.error(`Failed to fetch comments: ${error.message}`, error.stack);
      return respond(res, HttpStatus.BAD_REQUEST, false, error.message);
    }
  }
}
