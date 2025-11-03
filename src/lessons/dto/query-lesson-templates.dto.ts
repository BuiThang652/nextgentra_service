import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsInt, IsUUID, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';
import { DifficultyLevel, LessonStatus } from './create-lesson-template.dto';

export class QueryLessonTemplatesDto {
  @ApiPropertyOptional({
    description: 'Số trang (bắt đầu từ 1)',
    example: 1,
    minimum: 1
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Số bài giảng mỗi trang',
    example: 10,
    minimum: 1,
    maximum: 100
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Tìm kiếm theo tiêu đề hoặc mô tả',
    example: 'JavaScript'
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  search?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo ID lĩnh vực học tập',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsOptional()
  @IsUUID()
  learningAreaId?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo ID tác giả',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsOptional()
  @IsUUID()
  authorId?: string;

  @ApiPropertyOptional({
    description: 'Lọc theo mức độ khó',
    enum: DifficultyLevel,
    example: DifficultyLevel.BEGINNER
  })
  @IsOptional()
  @IsEnum(DifficultyLevel)
  difficultyLevel?: DifficultyLevel;

  @ApiPropertyOptional({
    description: 'Lọc theo trạng thái',
    enum: LessonStatus,
    example: LessonStatus.PUBLISHED
  })
  @IsOptional()
  @IsEnum(LessonStatus)
  status?: LessonStatus;

  @ApiPropertyOptional({
    description: 'Lọc theo tag',
    example: 'javascript'
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  tag?: string;

  @ApiPropertyOptional({
    description: 'Sắp xếp theo (title|createdAt|updatedAt|durationMinutes)',
    example: 'createdAt',
    default: 'createdAt'
  })
  @IsOptional()
  @IsString()
  @IsEnum(['title', 'createdAt', 'updatedAt', 'durationMinutes'])
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Thứ tự sắp xếp',
    enum: ['asc', 'desc'],
    example: 'desc',
    default: 'desc'
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}