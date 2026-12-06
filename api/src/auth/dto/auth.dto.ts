import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { MaxLength, IsEmail, IsString, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class RegisterDto {
  @ApiProperty({
    description: 'Email address for the new account',
    example: 'patron@example.com',
    maxLength: 254,
  })
  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({
    description: 'Account password',
    example: 'password123',
    minLength: 8,
    maxLength: 72,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @ApiProperty({
    description: 'Display name for the new account',
    example: 'Jane Doe',
    minLength: 1,
    maxLength: 100,
  })
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;
}

export class LoginDto {
  @ApiProperty({
    description: 'Email address for an existing account',
    example: 'patron@example.com',
    maxLength: 254,
  })
  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({
    description: 'Account password',
    example: 'password123',
    minLength: 1,
    maxLength: 72,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;
}
