import { IsIn, IsNumber, IsString, Max, Min, MinLength } from 'class-validator';

export const WATER_POINT_TYPES = ['borehole', 'well', 'spring'] as const;

export class CreateWaterPointDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsString()
  @IsIn(WATER_POINT_TYPES)
  type!: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @IsString()
  @MinLength(1)
  ward!: string;
}
