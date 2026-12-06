import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNumber, IsString, Max, Min, MinLength } from 'class-validator';

export const WATER_POINT_TYPES = ['borehole', 'well', 'spring'] as const;

export class CreateWaterPointDto {
  @ApiProperty({
    description: 'Water point name',
    example: 'Kibera Borehole A',
    type: String,
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({
    description: 'Water point type',
    enum: [...WATER_POINT_TYPES],
    example: 'borehole',
    type: String,
  })
  @IsString()
  @IsIn(WATER_POINT_TYPES)
  type!: string;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: -1.3133,
    type: Number,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: 36.7891,
    type: Number,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiProperty({
    description: 'Ward where the water point is located',
    example: 'Kibra',
    type: String,
    minLength: 1,
  })
  @IsString()
  @MinLength(1)
  ward!: string;
}
