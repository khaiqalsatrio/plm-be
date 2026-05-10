import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';

export class NotificationSettingsDto {
  @IsBoolean()
  @IsOptional()
  @ApiProperty({ description: 'Peringatan sistem kritis', example: true })
  system_alerts?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({ description: 'Notifikasi registrasi user baru', example: true })
  user_registrations?: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({ description: 'Laporan mingguan otomatis', example: false })
  weekly_reports?: boolean;
}
