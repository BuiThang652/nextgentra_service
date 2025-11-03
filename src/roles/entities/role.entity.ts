import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsObject,
  Length,
  IsDateString,
} from 'class-validator';

export class RoleEntity {
  @ApiProperty({
    description: 'Role unique identifier',
    example: '10000000-0000-0000-0000-000000000003',
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Role name (unique within organization)',
    example: 'Teacher',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiPropertyOptional({
    description: 'Role description',
    example: 'Teachers can create and manage lessons and courses',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Role group ID',
    example: '11111111-1111-1111-1111-111111111111',
  })
  @IsOptional()
  @IsUUID()
  roleGroupId?: string;

  @ApiPropertyOptional({
    description: 'Organization ID (null for system roles)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiProperty({
    description: 'Whether this is a system role (cannot be deleted)',
    example: false,
  })
  @IsBoolean()
  isSystemRole: boolean;

  @ApiProperty({
    description: 'Role permissions object with resources and actions',
    example: {
      courses: { read: true, create: true, update: true, delete: false },
      lessons: { read: true, create: true, update: true, delete: false },
      users: { read: true, create: false, update: false, delete: false },
    },
  })
  @IsObject()
  permissions: Record<string, any> | any;

  @ApiProperty({
    description: 'Role creation timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsDateString()
  createdAt: Date;

  // Relations (populated on demand)
  @ApiPropertyOptional({
    description: 'Role group information',
  })
  roleGroup?: {
    id: string;
    name: string;
    description?: string;
  };

  @ApiPropertyOptional({
    description: 'Organization information',
  })
  organization?: {
    id: string;
    name: string;
    code: string;
  };

  @ApiPropertyOptional({
    description: 'Number of users with this role',
  })
  userCount?: number;

  @ApiPropertyOptional({
    description: 'List of users with this role (if requested)',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        fullName: { type: 'string' },
        email: { type: 'string' },
        assignedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  users?: Array<{
    id: string;
    fullName: string;
    email: string;
    assignedAt: Date;
  }>;

  constructor(partial: Partial<RoleEntity>) {
    Object.assign(this, partial);
  }
}