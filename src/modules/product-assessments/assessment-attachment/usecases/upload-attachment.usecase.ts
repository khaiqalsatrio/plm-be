import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DocumentType } from 'src/common/constant/enum';
import { AuthenticatedUser } from 'src/common/types/auth-context.type';
import { AssessmentAttachment } from 'src/entities/assessment-attachment.entity';
import { ProductAssessment } from 'src/entities/product-assessment.entity';
import MinioClient from 'src/libraries/minio';

@Injectable()
export class UploadAttachmentUseCase {
  private readonly logger = new Logger(UploadAttachmentUseCase.name);

  constructor(
    @InjectRepository(AssessmentAttachment)
    private readonly attachmentRepo: Repository<AssessmentAttachment>,
    @InjectRepository(ProductAssessment)
    private readonly assessmentRepo: Repository<ProductAssessment>,
    private readonly minioClient: MinioClient,
  ) {}

  async execute(
    assessmentId: string,
    file: { buffer: Buffer; originalname: string; mimetype: string },
    logged: AuthenticatedUser,
    is_private: boolean = false,
  ) {
    try {
      // 1. Validasi Assessment
      const assessment = await this.assessmentRepo.findOne({ where: { id: assessmentId } });
      if (!assessment) {
        throw new Error('Assessment tidak ditemukan');
      }

      // 2. Upload ke MinIO
      const timestamp = new Date().getTime();
      const objectName = `attachment-${timestamp}-${file.originalname}`;
      
      const uploadResult = is_private 
        ? await this.minioClient.uploadLegal(objectName, file.buffer as any, {
            'Content-Type': file.mimetype,
            'Uploaded-By': logged.id,
            'Domain': 'assessment',
          })
        : await this.minioClient.upload(objectName, file.buffer as any, {
            'Content-Type': file.mimetype,
            'Uploaded-By': logged.id,
            'Domain': 'assessment',
          });

      if (!uploadResult) {
        throw new Error('Gagal mengunggah file ke MinIO');
      }

      // 3. Simpan Metadata ke DB
      const attachment = new AssessmentAttachment();
      attachment.assessment_id = assessmentId;
      attachment.file_name = file.originalname;
      attachment.file_url = uploadResult.url;
      attachment.bucket = uploadResult.bucket;
      attachment.is_private = is_private;
      attachment.file_type = file.mimetype;
      attachment.document_type = DocumentType.OTHER;
      attachment.uploaded_by = logged.id;

      return await this.attachmentRepo.save(attachment);
    } catch (error) {
      this.logger.error(`Error uploading attachment for assessment ${assessmentId}: ${error.message}`);
      throw error;
    }
  }

  async findAll(assessmentId: string, logged: AuthenticatedUser) {
    const attachments = await this.attachmentRepo.find({
      where: { assessment_id: assessmentId },
      order: { created_at: 'DESC' },
    });

    // Generate presigned URLs for all attachments based on SPEC
    const allowedLegalRoles = ['legal_reviewer', 'approver', 'senior_approver', 'management', 'final_validation'];

    return await Promise.all(attachments.map(async (attachment) => {
      const canAccess = !attachment.is_private || allowedLegalRoles.includes(logged.role);
      
      if (!canAccess) {
        return { ...attachment, download_url: null };
      }

      const objectName = attachment.file_url.split('/').pop();
      const presignedUrl = await this.minioClient.getPresignedUrl(
        attachment.bucket, 
        objectName, 
        3600 // 1 hour expiry
      );
      return {
        ...attachment,
        download_url: presignedUrl
      };
    }));
  }

  async getDownloadUrl(assessmentId: string, attachmentId: string, logged: AuthenticatedUser) {
    const attachment = await this.attachmentRepo.findOne({ 
      where: { id: attachmentId, assessment_id: assessmentId } 
    });
    
    if (!attachment) {
      throw new Error('Lampiran tidak ditemukan');
    }

    // SPEC Access Control
    const allowedLegalRoles = ['legal_reviewer', 'approver', 'senior_approver', 'management', 'final_validation'];
    if (attachment.is_private && !allowedLegalRoles.includes(logged.role)) {
      throw new Error('Anda tidak memiliki akses untuk mengunduh dokumen privat legal ini');
    }

    const objectName = attachment.file_url.split('/').pop();
    return await this.minioClient.getPresignedUrl(
      attachment.bucket, 
      objectName, 
      3600
    );
  }
}
