import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsUrl,
  IsObject,
  Length,
  IsEmail,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateOrganizationDto {
  @ApiProperty({
    description: 'Organization name',
    example: 'NextGentra University',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiProperty({
    description: 'Organization unique code',
    example: 'NGU001',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @Length(1, 50)
  @Transform(({ value }) => value?.trim()?.toUpperCase())
  code: string;

  @ApiPropertyOptional({
    description: 'Organization description',
    example: 'Leading educational institution for next-generation learning',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'Organization logo URL',
    example: 'https://example.com/logo.png',
  })
  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @ApiPropertyOptional({
    description: 'Organization domain',
    example: 'nextgentra.edu',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  domain?: string;

  @ApiPropertyOptional({
    description: 'Organization settings as JSON',
    example: {
      timezone: 'Asia/Ho_Chi_Minh',
      language: 'vi',
      emailDomain: '@nextgentra.edu',
      features: {
        enableMessaging: true,
        enableAdvancedAnalytics: true
      }
    },
  })
  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Whether organization is active',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean = true;
}

export class UpdateOrganizationDto {
  @ApiPropertyOptional({
    description: 'Organization name',
    example: 'NextGentra University - Updated',
    minLength: 1,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  name?: string;

  @ApiPropertyOptional({
    description: 'Organization description',
    example: 'Updated description for our educational institution',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'Organization logo URL',
    example: 'https://example.com/new-logo.png',
  })
  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @ApiPropertyOptional({
    description: 'Organization domain',
    example: 'nextgentra.edu',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  domain?: string;

  @ApiPropertyOptional({
    description: 'Organization settings as JSON',
    example: {
      timezone: 'Asia/Ho_Chi_Minh',
      language: 'en',
      features: {
        enableMessaging: true,
        enableAdvancedAnalytics: false
      }
    },
  })
  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Whether organization is active',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class OrganizationQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for organization name or code',
    example: 'university',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (typeof value === 'boolean') return value;
    return undefined;
  })
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({
    description: 'Page number (starts from 1)',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => parseInt(value) || 1)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @Transform(({ value }) => Math.min(parseInt(value) || 10, 100))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}