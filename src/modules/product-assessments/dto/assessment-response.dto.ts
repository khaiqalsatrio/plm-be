import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class SingleResponseDto {
  @IsUUID()
  @ApiProperty({ description: 'ID Pertanyaan', example: 'uuid' })
  public question_id: string;

  @IsUUID()
  @ApiProperty({ description: 'ID Kriteria', example: 'uuid' })
  public criteria_id: string;

  @IsUUID()
  @ApiProperty({ description: 'ID Seksi', example: 'uuid' })
  public section_id: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Jawaban Teks', example: 'Ya, produk sudah memiliki sistem autentikasi', nullable: true })
  public answer_text?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ description: 'Jawaban Angka', example: 10, nullable: true })
  public answer_number?: number;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({ description: 'Jawaban Boolean', example: true, nullable: true })
  public answer_boolean?: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Jawaban Opsi (Dropdown/Radio)', example: 'Option A', nullable: true })
  public answer_option?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: 'Catatan Tambahan', example: 'Lihat lampiran dokumen BRD hal 12', nullable: true })
  public note?: string;
}

export class SaveAssessmentResponsesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SingleResponseDto)
  @ApiProperty({ type: [SingleResponseDto], description: 'Daftar jawaban kuesioner' })
  public responses: SingleResponseDto[];
}
