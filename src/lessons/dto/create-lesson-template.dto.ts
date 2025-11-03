import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, IsArray, IsInt, IsEnum, IsBoolean, Min, Max, ArrayMinSize } from 'class-validator';
import { Transform } from 'class-transformer';

export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate', 
  ADVANCED = 'advanced',
  ALL_LEVELS = 'all_levels'
}

export enum LessonStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived'
}

export class CreateLessonTemplateDto {
  @ApiProperty({
    description: 'Tiêu đề bài giảng',
    example: 'Lập trình JavaScript cơ bản',
    minLength: 1,
    maxLength: 255
  })
  @IsString()
  @Transform(({ value }) => value?.trim())
  title: string;

  @ApiPropertyOptional({
    description: 'Mô tả chi tiết bài giảng',
    example: 'Khóa học này sẽ giúp bạn hiểu các khái niệm cơ bản về JavaScript...'
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  description?: string;

  @ApiPropertyOptional({
    description: 'ID của lĩnh vực học tập',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsOptional()
  @IsUUID()
  learningAreaId?: string;

  @ApiPropertyOptional({
    description: 'Thời lượng bài giảng (phút)',
    example: 45,
    minimum: 1,
    maximum: 480
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(480)
  durationMinutes?: number;

  @ApiPropertyOptional({
    description: 'Mức độ khó',
    enum: DifficultyLevel,
    example: DifficultyLevel.BEGINNER
  })
  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficultyLevel?: DifficultyLevel;

  @ApiPropertyOptional({
    description: 'Mục tiêu học tập',
    example: ['Hiểu cú pháp JavaScript cơ bản', 'Viết được function đơn giản'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  objectives?: string[];

  @ApiPropertyOptional({
    description: 'Kiến thức tiên quyết',
    example: ['Biết HTML cơ bản', 'Hiểu logic lập trình cơ bản'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  prerequisites?: string[];

  @ApiPropertyOptional({
    description: 'Thẻ tag',
    example: ['javascript', 'frontend', 'web'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  tags?: string[];

  @ApiPropertyOptional({
    description: 'Bài giảng công khai hay không',
    example: false,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({
    description: 'Trạng thái bài giảng',
    enum: LessonStatus,
    example: LessonStatus.DRAFT,
    default: LessonStatus.DRAFT
  })
  @IsOptional()
  @IsEnum(LessonStatus)
  status?: LessonStatus;

  @ApiPropertyOptional({
    description: 'Phiên bản bài giảng',
    example: '1.0',
    default: '1.0'
  })
  @IsOptional()
  @IsString()
  version?: string;
}