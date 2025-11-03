import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsObject,
  IsInt,
  IsEnum,
  Length,
  ValidateNested,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

// Define standard permission structure
export class PermissionDto {
  @ApiPropertyOptional({
    description: 'Read permission',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  read?: boolean;

  @ApiPropertyOptional({
    description: 'Create permission',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  create?: boolean;

  @ApiPropertyOptional({
    description: 'Update permission',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  update?: boolean;

  @ApiPropertyOptional({
    description: 'Delete permission',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  delete?: boolean;

  @ApiPropertyOptional({
    description: 'Full access to all actions',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  '*'?: boolean;
}

export class CreateRoleDto {
  @ApiProperty({
    description: 'Role name (unique within organization)',
    example: 'Content Manager',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @Length(1, 100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({
    description: 'Role description',
    example: 'Can manage course content and lesson templates',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'Role group ID',
    example: '11111111-1111-1111-1111-111111111111',
  })
  @IsOptional()
  @IsUUID()
  roleGroupId?: string;

  @ApiPropertyOptional({
    description: 'Organization ID (leave empty for system roles)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Mark as system role (cannot be deleted, admin only)',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isSystemRole?: boolean = false;

  @ApiProperty({
    description: 'Role permissions object defining access to resources',
    example: {
      courses: { read: true, create: true, update: true, delete: false },
      lessons: { read: true, create: true, update: true, delete: false },
      assignments: { read: true, create: true, update: true, delete: false },
      users: { read: true, create: false, update: false, delete: false },
      classes: { read: true, create: false, update: false, delete: false },
      reports: { read: true, create: false, update: false, delete: false },
    },
    type: 'object',
    additionalProperties: {
      type: 'object',
      properties: {
        read: { type: 'boolean' },
        create: { type: 'boolean' },
        update: { type: 'boolean' },
        delete: { type: 'boolean' },
      },
    },
  })
  @IsObject()
  permissions: Record<string, Record<string, boolean>>;
}

export class UpdateRoleDto {
  @ApiPropertyOptional({
    description: 'Role name (unique within organization)',
    example: 'Senior Teacher',
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  @Transform(({ value }) => value?.trim())
  name?: string;

  @ApiPropertyOptional({
    description: 'Role description',
    example: 'Senior teachers with additional administrative privileges',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'Role group ID',
    example: '11111111-1111-1111-1111-111111111111',
  })
  @IsOptional()
  @IsUUID()
  roleGroupId?: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Updated permissions object',
    example: {
      courses: { read: true, create: true, update: true, delete: true },
      lessons: { read: true, create: true, update: true, delete: true },
      users: { read: true, create: true, update: false, delete: false },
    },
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  permissions?: Record<string, Record<string, boolean>>;
}

export class DuplicateRoleDto {
  @ApiProperty({
    description: 'New role name',
    example: 'Advanced Teacher',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @Length(1, 100)
  @Transform(({ value }) => value?.trim())
  name: string;

  @ApiPropertyOptional({
    description: 'New role description',
    example: 'Copy of Teacher role with additional permissions',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'Target organization ID (if different from source)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Modify permissions during duplication',
    example: {
      users: { read: true, create: true, update: false, delete: false },
    },
    type: 'object',
  })
  @IsOptional()
  @IsObject()
  permissionOverrides?: Record<string, Record<string, boolean>>;
}

export class RoleQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for role name or description',
    example: 'teacher',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Filter by role group ID',
    example: '11111111-1111-1111-1111-111111111111',
  })
  @IsOptional()
  @IsUUID()
  roleGroupId?: string;

  @ApiPropertyOptional({
    description: 'Filter by system role status',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  isSystemRole?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by specific permission on resource',
    example: 'users.create',
  })
  @IsOptional()
  @IsString()
  hasPermission?: string;

  @ApiPropertyOptional({
    description: 'Include user count in response',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeUserCount?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include users list in response',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeUsers?: boolean = false;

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
    example: 'name',
    enum: ['name', 'createdAt', 'userCount'],
    default: 'name',
  })
  @IsOptional()
  @IsEnum(['name', 'createdAt', 'userCount'])
  sortBy?: string = 'name';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'asc',
    enum: ['asc', 'desc'],
    default: 'asc',
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'asc';
}

export class PermissionCheckDto {
  @ApiProperty({
    description: 'Resource name to check permission for',
    example: 'courses',
  })
  @IsString()
  resource: string;

  @ApiProperty({
    description: 'Action to check permission for',
    example: 'create',
    enum: ['read', 'create', 'update', 'delete', '*'],
  })
  @IsEnum(['read', 'create', 'update', 'delete', '*'])
  action: string;
}

export class BulkPermissionUpdateDto {
  @ApiProperty({
    description: 'Array of role IDs to update',
    example: ['role1-uuid', 'role2-uuid'],
    type: [String],
  })
  @IsUUID('4', { each: true })
  roleIds: string[];

  @ApiProperty({
    description: 'Permission changes to apply',
    example: {
      courses: { read: true, create: true },
      lessons: { read: true, create: false },
    },
    type: 'object',
  })
  @IsObject()
  permissions: Record<string, Record<string, boolean>>;

  @ApiPropertyOptional({
    description: 'Whether to merge with existing permissions or replace them',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  merge?: boolean = true;
}