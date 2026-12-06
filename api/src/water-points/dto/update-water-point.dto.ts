import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { WATER_POINT_TYPES } from './create-water-point.dto';

export class UpdateWaterPointDto {
  @ApiPropertyOptional({
    description: 'Water point name',
    example: 'Kibera Borehole A',
    type: String,
    minLength: 1,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiPropertyOptional({
    description: 'Water point type',
    enum: [...WATER_POINT_TYPES],
    example: 'borehole',
    type: String,
  })
  @IsOptional()
  @IsString()
  @IsIn(WATER_POINT_TYPES)
  type?: string;

  @ApiPropertyOptional({
    description: 'Latitude coordinate',
    example: -1.3133,
    type: Number,
    minimum: -90,
    maximum: 90,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude coordinate',
    example: 36.7891,
    type: Number,
    minimum: -180,
    maximum: 180,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Ward where the water point is located',
    example: 'Kibra',
    type: String,
    minLength: 1,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  ward?: string;
}
