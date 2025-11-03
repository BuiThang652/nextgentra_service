import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsUrl,
  IsEnum,
  IsArray,
  IsNumber,
  IsDate,
  IsObject,
  Length,
  IsInt,
} from 'class-validator';

export enum CourseLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  ALL_LEVELS = 'all_levels',
}

export enum CourseStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum CourseEnrollmentType {
  OPEN = 'open',
  INVITE = 'invite',
  APPROVAL = 'approval',
  PAID = 'paid',
}

export class CourseEntity {
  @ApiProperty({
    description: 'Course unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Course title',
    example: 'Introduction to Web Development',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @Length(1, 255)
  title: string;

  @ApiPropertyOptional({
    description: 'Course code (unique identifier)',
    example: 'WEB101',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    description: 'Full course description',
    example: 'Comprehensive introduction to modern web development technologies...',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Short course description',
    example: 'Learn HTML, CSS, and JavaScript fundamentals',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({
    description: 'Learning area ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  learningAreaId?: string;

  @ApiPropertyOptional({
    description: 'Course cover image URL',
    example: 'https://example.com/course-cover.jpg',
  })
  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @ApiPropertyOptional({
    description: 'Course difficulty level',
    enum: CourseLevel,
    example: CourseLevel.BEGINNER,
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiProperty({
    description: 'Course author ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  authorId: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Course price',
    example: 99.99,
  })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiPropertyOptional({
    description: 'Sale price (discounted)',
    example: 79.99,
  })
  @IsOptional()
  @IsNumber()
  salePrice?: number;

  @ApiProperty({
    description: 'Course status',
    enum: CourseStatus,
    example: CourseStatus.DRAFT,
  })
  @IsEnum(CourseStatus)
  status: CourseStatus;

  @ApiProperty({
    description: 'Enrollment type',
    enum: CourseEnrollmentType,
    example: CourseEnrollmentType.OPEN,
  })
  @IsEnum(CourseEnrollmentType)
  enrollmentType: CourseEnrollmentType;

  @ApiPropertyOptional({
    description: 'Maximum number of students',
    example: 100,
  })
  @IsOptional()
  @IsInt()
  maxStudents?: number;

  @ApiProperty({
    description: 'Whether certificates are enabled',
    example: true,
  })
  @IsBoolean()
  certificateEnabled: boolean;

  @ApiPropertyOptional({
    description: 'Course start date',
    example: '2024-01-15T00:00:00Z',
  })
  @IsOptional()
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Course end date',
    example: '2024-06-15T00:00:00Z',
  })
  @IsOptional()
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Estimated duration in hours',
    example: 40,
  })
  @IsOptional()
  @IsInt()
  estimatedDurationHours?: number;

  @ApiPropertyOptional({
    description: 'Course learning objectives',
    example: ['Understand HTML structure', 'Learn CSS styling', 'Master JavaScript basics'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  objectives?: string[];

  @ApiPropertyOptional({
    description: 'Course prerequisites',
    example: ['Basic computer skills', 'Text editor knowledge'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  prerequisites?: string[];

  @ApiPropertyOptional({
    description: 'Course tags',
    example: ['web development', 'programming', 'beginner'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { difficulty: 'easy', category: 'technology' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty({
    description: 'Course creation timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsDate()
  createdAt: Date;

  @ApiProperty({
    description: 'Course last update timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsDate()
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Course publication timestamp',
    example: '2023-10-21T10:00:00Z',
  })
  @IsOptional()
  @IsDate()
  publishedAt?: Date;

  // Relations (populated on demand)
  @ApiPropertyOptional({
    description: 'Course author information',
  })
  author?: {
    id: string;
    fullName: string;
    email: string;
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
    description: 'Learning area information',
  })
  learningArea?: {
    id: string;
    name: string;
    description?: string;
  };

  // Statistics (populated on demand)
  @ApiPropertyOptional({
    description: 'Number of enrolled students',
  })
  enrollmentCount?: number;

  @ApiPropertyOptional({
    description: 'Number of completed enrollments',
  })
  completionCount?: number;

  @ApiPropertyOptional({
    description: 'Average completion percentage',
  })
  averageCompletion?: number;

  @ApiPropertyOptional({
    description: 'Number of course sections',
  })
  sectionCount?: number;

  @ApiPropertyOptional({
    description: 'Number of course modules',
  })
  moduleCount?: number;

  @ApiPropertyOptional({
    description: 'Course rating',
  })
  rating?: number;

  @ApiPropertyOptional({
    description: 'Number of ratings',
  })
  ratingCount?: number;

  constructor(partial: Partial<CourseEntity>) {
    Object.assign(this, partial);
  }
}