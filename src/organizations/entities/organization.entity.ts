import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrganizationEntity {
  @ApiProperty({
    description: 'Organization unique identifier',
    example: '10000000-0000-0000-0000-000000000001',
  })
  id: string;

  @ApiProperty({
    description: 'Organization name',
    example: 'NextGentra University',
  })
  name: string;

  @ApiProperty({
    description: 'Organization unique code',
    example: 'NGU001',
  })
  code: string;

  @ApiPropertyOptional({
    description: 'Organization description',
    example: 'Leading educational institution for next-generation learning',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Organization logo URL',
    example: 'https://example.com/logo.png',
  })
  logoUrl?: string;

  @ApiPropertyOptional({
    description: 'Organization domain',
    example: 'nextgentra.edu',
  })
  domain?: string;

  @ApiProperty({
    description: 'Organization settings',
    example: {
      timezone: 'Asia/Ho_Chi_Minh',
      language: 'vi',
      features: {
        enableMessaging: true,
        enableAdvancedAnalytics: true
      }
    },
  })
  settings: Record<string, any>;

  @ApiProperty({
    description: 'Whether organization is active',
    example: true,
  })
  active: boolean;

  @ApiProperty({
    description: 'Organization creation timestamp',
    example: '2025-11-02T10:00:00Z',
  })
  createdAt: Date;

  @ApiPropertyOptional({
    description: 'Total number of users in organization',
    example: 150,
  })
  userCount?: number;

  @ApiPropertyOptional({
    description: 'Total number of classes in organization',
    example: 25,
  })
  classCount?: number;

  @ApiPropertyOptional({
    description: 'Total number of courses in organization',
    example: 45,
  })
  courseCount?: number;

  @ApiPropertyOptional({
    description: 'Organization statistics',
    example: {
      totalUsers: 150,
      activeUsers: 142,
      totalClasses: 25,
      activeCourses: 45,
      totalLessons: 320
    }
  })
  statistics?: Record<string, any>;

  constructor(partial: Partial<OrganizationEntity>) {
    Object.assign(this, partial);
  }
}