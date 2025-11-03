import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { LessonsService } from './lessons.service';
import { CreateLessonTemplateDto } from './dto/create-lesson-template.dto';
import { UpdateLessonTemplateDto } from './dto/update-lesson-template.dto';
import { QueryLessonTemplatesDto } from './dto/query-lesson-templates.dto';
import { CloneLessonTemplateDto } from './dto/clone-lesson-template.dto';
import { LessonTemplateEntity } from './entities/lesson-template.entity';

// Note: JwtAuthGuard will be implemented later
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('4. Bài học')
@Controller('lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  // @UseGuards(JwtAuthGuard) // Will be uncommented after auth implementation
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '➕ Tạo bài giảng mới',
    description: 'Tạo một bài giảng mới trong hệ thống NextGentra LMS'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bài giảng đã được tạo thành công',
    type: LessonTemplateEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Chưa đăng nhập hoặc token không hợp lệ',
  })
  async create(
    @Body() createLessonDto: CreateLessonTemplateDto,
    @Request() req: any, // Will be properly typed after auth implementation
  ): Promise<LessonTemplateEntity> {
    const userId = req.user?.id || 'temp-user-id'; // Temporary for development
    return this.lessonsService.create(createLessonDto, userId);
  }

  @Get()
  @ApiOperation({
    summary: '📋 Lấy danh sách bài giảng',
    description: 'Lấy danh sách bài giảng với phân trang, tìm kiếm và lọc'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Danh sách bài giảng được trả về thành công',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/LessonTemplateEntity' }
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            total: { type: 'number', example: 50 },
            totalPages: { type: 'number', example: 5 }
          }
        }
      }
    }
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Số trang (bắt đầu từ 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Số bài giảng mỗi trang' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Tìm kiếm theo tiêu đề hoặc mô tả' })
  @ApiQuery({ name: 'learningAreaId', required: false, type: String, description: 'Lọc theo ID lĩnh vực học tập' })
  @ApiQuery({ name: 'authorId', required: false, type: String, description: 'Lọc theo ID tác giả' })
  @ApiQuery({ name: 'difficultyLevel', required: false, enum: ['beginner', 'intermediate', 'advanced', 'all_levels'] })
  @ApiQuery({ name: 'status', required: false, enum: ['draft', 'published', 'archived'] })
  @ApiQuery({ name: 'tag', required: false, type: String, description: 'Lọc theo tag' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['title', 'createdAt', 'updatedAt', 'durationMinutes'] })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  async findAll(
    @Query() query: QueryLessonTemplatesDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id; // Optional for public access
    return this.lessonsService.findAll(query, userId);
  }

  @Get(':id')
  @ApiOperation({
    summary: '🔍 Lấy chi tiết bài giảng',
    description: 'Lấy thông tin chi tiết của một bài giảng theo ID'
  })
  @ApiParam({
    name: 'id',
    description: 'ID của bài giảng',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Chi tiết bài giảng được trả về thành công',
    type: LessonTemplateEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy bài giảng',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Không có quyền truy cập bài giảng này',
  })
  async findOne(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<LessonTemplateEntity> {
    const userId = req.user?.id;
    return this.lessonsService.findOne(id, userId);
  }

  @Patch(':id')
  // @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '✏️ Chỉnh sửa bài giảng',
    description: 'Cập nhật thông tin của một bài giảng. Chỉ tác giả mới có thể chỉnh sửa.'
  })
  @ApiParam({
    name: 'id',
    description: 'ID của bài giảng cần chỉnh sửa',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bài giảng đã được cập nhật thành công',
    type: LessonTemplateEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy bài giảng',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Bạn chỉ có thể chỉnh sửa bài giảng của chính mình',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Chưa đăng nhập hoặc token không hợp lệ',
  })
  async update(
    @Param('id') id: string,
    @Body() updateLessonDto: UpdateLessonTemplateDto,
    @Request() req: any,
  ): Promise<LessonTemplateEntity> {
    const userId = req.user?.id || 'temp-user-id';
    return this.lessonsService.update(id, updateLessonDto, userId);
  }

  @Delete(':id')
  // @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '🗑️ Xóa bài giảng',
    description: 'Xóa một bài giảng khỏi hệ thống. Chỉ tác giả mới có thể xóa.'
  })
  @ApiParam({
    name: 'id',
    description: 'ID của bài giảng cần xóa',
    example: '550e8400-e29b-41d4-a716-446655440000'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bài giảng đã được xóa thành công',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Lesson template deleted successfully' },
        id: { type: 'string', example: '550e8400-e29b-41d4-a716-446655440000' }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy bài giảng',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Bạn chỉ có thể xóa bài giảng của chính mình',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Không thể xóa bài giảng đang được sử dụng',
  })
  async remove(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    const userId = req.user?.id || 'temp-user-id';
    return this.lessonsService.remove(id, userId);
  }

  @Post('clone')
  // @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: '📋 Nhân bản bài giảng',
    description: 'Tạo bản sao của một bài giảng đã có. Bản sao sẽ thuộc về người thực hiện nhân bản.'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bài giảng đã được nhân bản thành công',
    type: LessonTemplateEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy bài giảng gốc',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Không có quyền nhân bản bài giảng này',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Chưa đăng nhập hoặc token không hợp lệ',
  })
  async clone(
    @Body() cloneDto: CloneLessonTemplateDto,
    @Request() req: any,
  ): Promise<LessonTemplateEntity> {
    const userId = req.user?.id || 'temp-user-id';
    return this.lessonsService.clone(cloneDto, userId);
  }
}