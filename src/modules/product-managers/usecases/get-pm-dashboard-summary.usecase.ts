import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductAssessment } from 'src/entities/product-assessment.entity';
import { SectionType } from 'src/common/constant/enum';

@Injectable()
export class GetPMDashboardSummaryUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
  ) {}

  async execute(id: string) {
    const assessment = await this.assessmentRepo.findOne({
      where: { id },
      relations: ['product', 'reviews'],
    });

    if (!assessment) {
      throw new NotFoundException('Assessment tidak ditemukan');
    }

    // Map reviews by domain
    const reviewSummary = {
      technical: assessment.reviews.find(r => r.review_type === SectionType.TECHNICAL),
      business: assessment.reviews.find(r => r.review_type === SectionType.BUSINESS),
      legal: assessment.reviews.find(r => r.review_type === SectionType.LEGAL),
    };

    return {
      assessment_id: assessment.id,
      assessment_no: assessment.assessment_no,
      product_name: assessment.product.product_name,
      total_score: assessment.total_score,
      overall_risk_level: assessment.overall_risk_level,
      domains: [
        {
          name: 'Technical',
          score: assessment.technical_score,
          risk_level: assessment.technical_risk_level,
          status: assessment.technical_status,
          reviewer_note: reviewSummary.technical?.summary || '-',
          recommendation: reviewSummary.technical?.recommendation || '-',
        },
        {
          name: 'Business',
          score: assessment.business_score,
          risk_level: assessment.business_risk_level,
          status: assessment.business_status,
          reviewer_note: reviewSummary.business?.summary || '-',
          recommendation: reviewSummary.business?.recommendation || '-',
        },
        {
          name: 'Legal',
          score: assessment.legal_score,
          risk_level: assessment.legal_risk_level,
          status: assessment.legal_status,
          reviewer_note: reviewSummary.legal?.summary || '-',
          recommendation: reviewSummary.legal?.recommendation || '-',
        },
      ],
    };
  }
}
