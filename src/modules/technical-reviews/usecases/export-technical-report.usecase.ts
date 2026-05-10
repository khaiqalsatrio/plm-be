import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as PDFDocument from 'pdfkit';
import { Repository } from 'typeorm';

import { ReviewStatus, SectionType } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentReview } from 'src/entities/assessment-review.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';

@Injectable()
export class ExportTechnicalReportUseCase {
  constructor(
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    @InjectRepository(AssessmentReview)
    private readonly reviewRepo: Repository<AssessmentReview>,
  ) {}

  async execute(logged: AuthenticatedUser): Promise<PDFKit.PDFDocument> {
    console.log('[ReportUseCase] Starting execution for user:', logged.id);
    try {
      // Fetch data for the report
      const reviews = await this.reviewRepo.find({
        where: { reviewer_id: logged.id, review_type: SectionType.TECHNICAL },
        relations: ['product_assessment', 'product_assessment.product'],
      });
      console.log('[ReportUseCase] Data fetched. Total reviews found:', reviews.length);

      const metrics = {
        total: reviews.length,
        completed: reviews.filter(r => r.review_status === ReviewStatus.REVIEWED).length,
        returned: reviews.filter(r => r.review_status === ReviewStatus.RETURNED).length,
        avgScore: reviews.length > 0 ? reviews.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0) / reviews.length : 0,
      };
      console.log('[ReportUseCase] Metrics calculated:', metrics);

      const doc = new PDFDocument({ margin: 50 });
      console.log('[ReportUseCase] PDF Document instance created');

      // HEADER
      doc
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('TECHNICAL REVIEW EXECUTIVE SUMMARY', { align: 'center' })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font('Helvetica')
        .text(`Reviewer: ${logged.name || 'Technical Reviewer'}`, { align: 'center' })
        .text(`Date Generated: ${new Date().toLocaleString('id-ID')}`, { align: 'center' })
        .moveDown(2);

      // SECTION 1: PERFORMANCE METRICS
      doc.font('Helvetica-Bold').fontSize(14).text('1. Performance Metrics', { underline: true }).moveDown(1);
      
      const startX = 70;
      let currentY = doc.y;

      doc.fontSize(10).font('Helvetica');
      doc.text('Total Assessments Handled:', startX, currentY);
      doc.text(`${metrics.total}`, startX + 200, currentY, { align: 'right' });
      currentY += 20;

      doc.text('Completed Reviews:', startX, currentY);
      doc.text(`${metrics.completed}`, startX + 200, currentY, { align: 'right' });
      currentY += 20;

      doc.text('Returned for Revision:', startX, currentY);
      doc.text(`${metrics.returned}`, startX + 200, currentY, { align: 'right' });
      currentY += 20;

      doc.font('Helvetica-Bold').text('Average Technical Score:', startX, currentY);
      doc.text(`${metrics.avgScore.toFixed(2)}%`, startX + 200, currentY, { align: 'right' });
      
      doc.moveDown(3);

      // SECTION 2: RECENT REVIEWS TABLE
      doc.font('Helvetica-Bold').fontSize(14).text('2. Recent Review Activities', { underline: true }).moveDown(1);
      
      // Table Header
      const tableTop = doc.y;
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('Product Name', 50, tableTop);
      doc.text('Status', 250, tableTop);
      doc.text('Score', 350, tableTop);
      doc.text('Risk', 400, tableTop);
      doc.text('Date', 470, tableTop);

      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      let rowY = tableTop + 25;
      doc.font('Helvetica').fontSize(8);

      reviews.slice(0, 15).forEach((review) => {
        if (rowY > 700) {
          doc.addPage();
          rowY = 50;
        }
        const productName = review?.product_assessment?.product?.product_name || 'N/A';
        const status = (review?.review_status || 'N/A').toUpperCase();
        const score = `${review?.score || 0}%`;
        const risk = (review?.risk_level || 'N/A').toUpperCase();
        const date = review?.reviewed_at 
          ? new Date(review.reviewed_at).toLocaleDateString() 
          : new Date(review.updated_at).toLocaleDateString();

        doc.text(productName, 50, rowY, { width: 190 });
        doc.text(status, 250, rowY);
        doc.text(score, 350, rowY);
        doc.text(risk, 400, rowY);
        doc.text(date, 470, rowY);
        rowY += 20;
      });

      // FOOTER
      const pages = doc.bufferedPageRange();
      for (let i = 0; i < pages.count; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages.count} - PLM System Confidential`,
          50,
          doc.page.height - 50,
          { align: 'center' }
        );
      }

      return doc;
    } catch (error) {
      console.error('[ExportTechnicalReportUseCase] ERROR:', error);
      throw error;
    }
  }
}
