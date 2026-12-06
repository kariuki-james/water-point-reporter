import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { WaterStatus } from '../../generated/prisma/client';

export class CreateReportDto {
  @ApiProperty({
    description: 'Reported operational status',
    enum: Object.values(WaterStatus),
    example: 'WORKING',
  })
  @IsEnum(WaterStatus)
  status!: WaterStatus;

  @ApiPropertyOptional({
    description: 'Optional note explaining the report',
    example: 'Reported by seed data',
    type: String,
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
