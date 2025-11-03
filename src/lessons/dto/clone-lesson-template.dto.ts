import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CloneLessonTemplateDto {
  @ApiProperty({
    description: 'ID của bài giảng gốc cần nhân bản',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @IsUUID()
  sourceId: string;
}