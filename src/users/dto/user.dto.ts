import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsInt,
  Length,
  IsPhoneNumber,
  IsStrongPassword,
  IsEnum,
  IsArray,
  ArrayMinSize,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @ApiPropertyOptional({
    description: 'Username (unique within organization)',
    example: 'john_doe',
    minLength: 3,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  username?: string;

  @ApiProperty({
    description: 'Email address (unique within organization)',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase())
  email: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+84901234567',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @ApiProperty({
    description: 'User password (minimum 8 characters)',
    example: 'SecurePassword123!',
    minLength: 8,
  })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
  })
  password: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  fullName: string;

  @ApiPropertyOptional({
    description: 'Display name',
    example: 'Johnny',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  @Transform(({ value }) => value?.trim())
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiPropertyOptional({
    description: 'User status ID (1=active, 2=pending, etc.)',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  statusId?: number = 1;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Email verification status',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  emailVerified?: boolean = false;

  @ApiPropertyOptional({
    description: 'Phone verification status',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  phoneVerified?: boolean = false;

  @ApiPropertyOptional({
    description: 'Two-factor authentication method',
    example: 'none',
    enum: ['none', 'sms', 'email', 'app'],
    default: 'none',
  })
  @IsOptional()
  @IsEnum(['none', 'sms', 'email', 'app'])
  twoFactorMethod?: string = 'none';

  @ApiPropertyOptional({
    description: 'Role IDs to assign to user',
    example: ['10000000-0000-0000-0000-000000000004'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds?: string[];
}

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'Username (unique within organization)',
    example: 'john_doe_updated',
    minLength: 3,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  username?: string;

  @ApiPropertyOptional({
    description: 'Email address (unique within organization)',
    example: 'john.doe.updated@example.com',
  })
  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase())
  email?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+84909876543',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Full name of the user',
    example: 'John Smith',
    minLength: 1,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  fullName?: string;

  @ApiPropertyOptional({
    description: 'Display name',
    example: 'Johnny Smith',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  @Transform(({ value }) => value?.trim())
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL',
    example: 'https://example.com/new-avatar.jpg',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiPropertyOptional({
    description: 'User status ID',
    example: 2,
  })
  @IsOptional()
  @IsInt()
  statusId?: number;

  @ApiPropertyOptional({
    description: 'Email verification status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  emailVerified?: boolean;

  @ApiPropertyOptional({
    description: 'Phone verification status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  phoneVerified?: boolean;

  @ApiPropertyOptional({
    description: 'Two-factor authentication enabled',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  twoFactorEnabled?: boolean;

  @ApiPropertyOptional({
    description: 'Two-factor authentication method',
    example: 'app',
    enum: ['none', 'sms', 'email', 'app'],
  })
  @IsOptional()
  @IsEnum(['none', 'sms', 'email', 'app'])
  twoFactorMethod?: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Current password',
    example: 'OldPassword123!',
  })
  @IsString()
  currentPassword: string;

  @ApiProperty({
    description: 'New password (minimum 8 characters)',
    example: 'NewSecurePassword123!',
    minLength: 8,
  })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
  })
  newPassword: string;
}

export class AssignRolesDto {
  @ApiProperty({
    description: 'Array of role IDs to assign',
    example: ['10000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  roleIds: string[];

  @ApiPropertyOptional({
    description: 'Replace existing roles (true) or add to existing (false)',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  replace?: boolean = false;
}

export class ChangeStatusDto {
  @ApiProperty({
    description: 'New status ID',
    example: 3,
  })
  @IsInt()
  statusId: number;

  @ApiPropertyOptional({
    description: 'Reason for status change',
    example: 'Account suspended due to policy violation',
  })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  reason?: string;
}

export class UserQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for name, email, or username',
    example: 'john',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by status ID',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  statusId?: number;

  @ApiPropertyOptional({
    description: 'Filter by organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Filter by role ID',
    example: '10000000-0000-0000-0000-000000000003',
  })
  @IsOptional()
  @IsUUID()
  roleId?: string;

  @ApiPropertyOptional({
    description: 'Filter by email verified status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  emailVerified?: boolean;

  @ApiPropertyOptional({
    description: 'Page number (starts from 1)',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value) || 1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => Math.min(parseInt(value) || 10, 100))
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort by field',
    example: 'createdAt',
    enum: ['createdAt', 'updatedAt', 'fullName', 'email', 'lastLogin'],
    default: 'createdAt',
  })
  @IsOptional()
  @IsEnum(['createdAt', 'updatedAt', 'fullName', 'email', 'lastLogin'])
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
    default: 'desc',
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}