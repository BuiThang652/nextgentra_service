import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LessonTemplateEntity {
  @ApiProperty({
    description: 'ID duy nhất của bài giảng',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  id: string;

  @ApiProperty({
    description: 'Tiêu đề bài giảng', 
    example: 'Lập trình JavaScript cơ bản'
  })
  title: string;

  @ApiPropertyOptional({
    description: 'Mô tả chi tiết bài giảng',
    example: 'Khóa học này sẽ giúp bạn hiểu các khái niệm cơ bản về JavaScript...'
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'ID của lĩnh vực học tập',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  learningAreaId?: string;

  @ApiProperty({
    description: 'ID tác giả bài giảng',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  authorId: string;

  @ApiPropertyOptional({
    description: 'Thời lượng bài giảng (phút)',
    example: 45
  })
  durationMinutes?: number;

  @ApiPropertyOptional({
    description: 'Mức độ khó',
    example: 'beginner',
    enum: ['beginner', 'intermediate', 'advanced', 'all_levels']
  })
  difficultyLevel?: string;

  @ApiPropertyOptional({
    description: 'Mục tiêu học tập',
    example: ['Hiểu cú pháp JavaScript cơ bản', 'Viết được function đơn giản'],
    type: [String]
  })
  objectives?: string[];

  @ApiPropertyOptional({
    description: 'Kiến thức tiên quyết', 
    example: ['Biết HTML cơ bản', 'Hiểu logic lập trình cơ bản'],
    type: [String]
  })
  prerequisites?: string[];

  @ApiPropertyOptional({
    description: 'Thẻ tag',
    example: ['javascript', 'frontend', 'web'],
    type: [String]
  })
  tags?: string[];

  @ApiProperty({
    description: 'Bài giảng công khai hay không',
    example: false
  })
  isPublic: boolean;

  @ApiPropertyOptional({
    description: 'ID tổ chức',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  organizationId?: string;

  @ApiProperty({
    description: 'Trạng thái bài giảng',
    example: 'draft',
    enum: ['draft', 'published', 'archived']
  })
  status: string;

  @ApiProperty({
    description: 'Phiên bản bài giảng',
    example: '1.0'
  })
  version: string;

  @ApiProperty({
    description: 'Ngày tạo',
    example: '2024-01-20T10:30:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Ngày cập nhật',
    example: '2024-01-20T15:45:00.000Z'
  })
  updatedAt: Date;

  // Related entities (optional)
  @ApiPropertyOptional({
    description: 'Thông tin tác giả'
  })
  author?: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string;
  };

  @ApiPropertyOptional({
    description: 'Thông tin lĩnh vực học tập'
  })
  learningArea?: {
    id: string;
    name: string;
    description?: string;
    icon?: string;
    color?: string;
  };

  @ApiPropertyOptional({
    description: 'Danh sách hoạt động trong bài giảng'
  })
  activities?: {
    id: string;
    title: string;
    description?: string;
    activityType: string;
    durationMinutes?: number;
    position: number;
  }[];

  constructor(partial: Partial<LessonTemplateEntity>) {
    Object.assign(this, partial);
  }
}