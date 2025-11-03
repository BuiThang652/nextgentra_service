import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsInt,
  IsDateString,
  Length,
  IsPhoneNumber,
} from 'class-validator';

export class UserEntity {
  @ApiProperty({
    description: 'User unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  id: string;

  @ApiPropertyOptional({
    description: 'Username (unique)',
    example: 'john_doe',
    minLength: 3,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  username?: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+84901234567',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'John Doe',
  })
  @IsString()
  @Length(1, 255)
  fullName: string;

  @ApiPropertyOptional({
    description: 'Display name',
    example: 'Johnny',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Avatar URL',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({
    description: 'User status ID',
    example: 1,
  })
  @IsInt()
  statusId: number;

  @ApiProperty({
    description: 'Email verification status',
    example: true,
  })
  @IsBoolean()
  emailVerified: boolean;

  @ApiProperty({
    description: 'Phone verification status',
    example: false,
  })
  @IsBoolean()
  phoneVerified: boolean;

  @ApiProperty({
    description: 'Two-factor authentication enabled',
    example: false,
  })
  @IsBoolean()
  twoFactorEnabled: boolean;

  @ApiProperty({
    description: 'Two-factor authentication method',
    example: 'none',
    enum: ['none', 'sms', 'email', 'app'],
  })
  @IsString()
  twoFactorMethod: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiProperty({
    description: 'Account creation timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsDateString()
  createdAt: Date;

  @ApiProperty({
    description: 'Account last update timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsDateString()
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Last login timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  lastLogin?: Date;

  // Password is excluded from serialization for security
  @Exclude({ toPlainOnly: true })
  passwordHash?: string;

  // Relations (optional, populated on demand)
  @ApiPropertyOptional({
    description: 'User status information',
  })
  status?: {
    id: number;
    name: string;
    description: string;
    color: string;
  };

  @ApiPropertyOptional({
    description: 'User organization information',
  })
  organization?: {
    id: string;
    name: string;
    code: string;
  };

  @ApiPropertyOptional({
    description: 'User profile information',
  })
  profile?: {
    bio?: string;
    dateOfBirth?: Date;
    gender?: string;
    address?: string;
    city?: string;
    country?: string;
    occupation?: string;
    interests?: string[];
    website?: string;
  };

  @ApiPropertyOptional({
    description: 'User roles',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  roles?: Array<{
    id: string;
    name: string;
    description: string;
    permissions: any;
  }>;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}