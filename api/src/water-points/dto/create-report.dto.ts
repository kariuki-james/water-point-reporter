import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { WaterStatus } from '../../generated/prisma/client';

export class CreateReportDto {
  @IsEnum(WaterStatus)
  status!: WaterStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
