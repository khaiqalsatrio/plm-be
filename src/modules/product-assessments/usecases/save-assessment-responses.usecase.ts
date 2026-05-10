import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentStatus, ReviewerType } from 'src/common/constant/enum';
import { LoggedDto } from 'src/common/dtos/logged.dto';
import { createAuditFields } from 'src/common/utils/audit.util';
import { AssessmentResponse } from 'src/entities/assessment-response.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';



import { SaveAssessmentResponsesDto } from '../dto/assessment-response.dto';

@Injectable()
export class SaveAssessmentResponsesUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentResponse)
    private readonly responseRepo: Repository<AssessmentResponse>,
  ) {}

  async execute(assessmentId: string, dto: SaveAssessmentResponsesDto, logged: LoggedDto) {
    // 1. Check Assessment
    const assessment = await this.assessmentRepo.findOne({
      where: { id: assessmentId },
      relations: ['product'],
    });

    if (!assessment) throw new NotFoundException('Assessment tidak ditemukan');
    
    // Security check: Only owner can save responses
    if (assessment.product.owner_id !== logged.id) {
      throw new ForbiddenException('Hanya Product Owner yang dapat mengisi kuesioner ini');
    }

    // Status check: Only can edit in Draft or Need Revision
    if (assessment.overall_status !== AssessmentStatus.DRAFT && assessment.overall_status !== AssessmentStatus.NEED_REVISION) {
      throw new ForbiddenException('Assessment tidak dapat diedit pada status saat ini');
    }

    // 2. Save Responses (Upsert)
    const savedResponses = [];
    for (const resDto of dto.responses) {
      let response = await this.responseRepo.findOne({
        where: {
          assessment_id: assessmentId,
          question_id: resDto.question_id,
          reviewer_type: ReviewerType.OWNER,
        },
      });

      if (!response) {
        response = new AssessmentResponse();
        response.assessment_id = assessmentId;
        response.question_id = resDto.question_id;
        response.reviewer_type = ReviewerType.OWNER;
        createAuditFields(response, logged);
      }

      response.section_id = resDto.section_id;
      response.criteria_id = resDto.criteria_id;
      response.answer_text = resDto.answer_text;
      response.answer_number = resDto.answer_number;
      response.answer_boolean = resDto.answer_boolean;
      response.answer_option = resDto.answer_option;
      response.note = resDto.note;

      // Logic to auto-calculate score could go here in the future
      
      savedResponses.push(await this.responseRepo.save(response));
    }

    return savedResponses;
  }
}
