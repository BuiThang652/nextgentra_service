import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsUUID,
  IsUrl,
  IsEnum,
  IsArray,
  IsNumber,
  IsBoolean,
  IsDate,
  IsObject,
  Min,
  Max,
  Length,
  ValidateNested,
  IsDecimal,
  IsInt,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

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

export class CreateCourseDto {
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
  @Length(1, 50)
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
  @Length(1, 500)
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
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: 'Sale price (discounted)',
    example: 79.99,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  salePrice?: number;

  @ApiPropertyOptional({
    description: 'Course status',
    enum: CourseStatus,
    example: CourseStatus.DRAFT,
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Enrollment type',
    enum: CourseEnrollmentType,
    example: CourseEnrollmentType.OPEN,
  })
  @IsOptional()
  @IsEnum(CourseEnrollmentType)
  enrollmentType?: CourseEnrollmentType;

  @ApiPropertyOptional({
    description: 'Maximum number of students',
    example: 100,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxStudents?: number;

  @ApiPropertyOptional({
    description: 'Whether certificates are enabled',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  certificateEnabled?: boolean;

  @ApiPropertyOptional({
    description: 'Course start date',
    example: '2024-01-15',
    type: 'string',
    format: 'date',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Course end date',
    example: '2024-06-15',
    type: 'string',
    format: 'date',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Estimated duration in hours',
    example: 40,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedDurationHours?: number;

  @ApiPropertyOptional({
    description: 'Course learning objectives',
    example: ['Understand HTML structure', 'Learn CSS styling', 'Master JavaScript basics'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  objectives?: string[];

  @ApiPropertyOptional({
    description: 'Course prerequisites',
    example: ['Basic computer skills', 'Text editor knowledge'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  prerequisites?: string[];

  @ApiPropertyOptional({
    description: 'Course tags',
    example: ['web development', 'programming', 'beginner'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Additional metadata',
    example: { difficulty: 'easy', category: 'technology' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdateCourseDto {
  @ApiPropertyOptional({
    description: 'Course title',
    example: 'Advanced Web Development',
    minLength: 1,
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  title?: string;

  @ApiPropertyOptional({
    description: 'Course code (unique identifier)',
    example: 'WEB201',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  code?: string;

  @ApiPropertyOptional({
    description: 'Full course description',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Short course description',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  shortDescription?: string;

  @ApiPropertyOptional({
    description: 'Learning area ID',
  })
  @IsOptional()
  @IsUUID()
  learningAreaId?: string;

  @ApiPropertyOptional({
    description: 'Course cover image URL',
  })
  @IsOptional()
  @IsUrl()
  coverImage?: string;

  @ApiPropertyOptional({
    description: 'Course difficulty level',
    enum: CourseLevel,
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    description: 'Course price',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    description: 'Sale price (discounted)',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  salePrice?: number;

  @ApiPropertyOptional({
    description: 'Course status',
    enum: CourseStatus,
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Enrollment type',
    enum: CourseEnrollmentType,
  })
  @IsOptional()
  @IsEnum(CourseEnrollmentType)
  enrollmentType?: CourseEnrollmentType;

  @ApiPropertyOptional({
    description: 'Maximum number of students',
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxStudents?: number;

  @ApiPropertyOptional({
    description: 'Whether certificates are enabled',
  })
  @IsOptional()
  @IsBoolean()
  certificateEnabled?: boolean;

  @ApiPropertyOptional({
    description: 'Course start date',
    type: 'string',
    format: 'date',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @ApiPropertyOptional({
    description: 'Course end date',
    type: 'string',
    format: 'date',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @ApiPropertyOptional({
    description: 'Estimated duration in hours',
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  estimatedDurationHours?: number;

  @ApiPropertyOptional({
    description: 'Course learning objectives',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  objectives?: string[];

  @ApiPropertyOptional({
    description: 'Course prerequisites',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  prerequisites?: string[];

  @ApiPropertyOptional({
    description: 'Course tags',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Additional metadata',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class CourseQueryDto {
  @ApiPropertyOptional({
    description: 'Search term for title, description, or tags',
    example: 'web development',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by author ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  authorId?: string;

  @ApiPropertyOptional({
    description: 'Filter by organization ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  organizationId?: string;

  @ApiPropertyOptional({
    description: 'Filter by learning area ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  learningAreaId?: string;

  @ApiPropertyOptional({
    description: 'Filter by course level',
    enum: CourseLevel,
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    description: 'Filter by course status',
    enum: CourseStatus,
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Filter by enrollment type',
    enum: CourseEnrollmentType,
  })
  @IsOptional()
  @IsEnum(CourseEnrollmentType)
  enrollmentType?: CourseEnrollmentType;

  @ApiPropertyOptional({
    description: 'Filter courses with certificates enabled',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  certificateEnabled?: boolean;

  @ApiPropertyOptional({
    description: 'Include enrollment statistics',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  includeStats?: boolean;

  @ApiPropertyOptional({
    description: 'Include author information',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  includeAuthor?: boolean;

  @ApiPropertyOptional({
    description: 'Include organization information',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  includeOrganization?: boolean;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'created_at',
    enum: ['title', 'created_at', 'updated_at', 'price', 'enrollments'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'created_at';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class CourseEnrollmentDto {
  @ApiProperty({
    description: 'User ID to enroll',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({
    description: 'User who performed the enrollment',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  enrolledBy?: string;
}

export class CourseSectionDto {
  @ApiProperty({
    description: 'Section title',
    example: 'Introduction to HTML',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @Length(1, 255)
  title: string;

  @ApiPropertyOptional({
    description: 'Section description',
    example: 'Learn the basics of HTML markup',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Section position in course',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  position: number;
}