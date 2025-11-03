import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrganizationGuard } from '../common/guards/organization.guard';
import { RolePermissionGuard } from '../common/guards/role-permission.guard';
import { RequirePermissions, RequireOrgAdmin } from '../common/decorators/permissions.decorator';
import { CoursesService } from './courses.service';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CourseQueryDto,
  CourseEnrollmentDto,
  CourseSectionDto,
} from './dto/course.dto';
import { CourseEntity } from './entities/course.entity';

@Controller('courses')
@UseGuards(JwtAuthGuard, OrganizationGuard, RolePermissionGuard)
@ApiTags('3. Khóa học')
@ApiBearerAuth('JWT-auth')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @RequirePermissions(['courses.create'])
  @ApiOperation({ 
    summary: 'Tạo khóa học mới',
    description: 'Tạo một khóa học mới với thông tin chi tiết và cấu hình ban đầu.'
  })
  @ApiCreatedResponse({
    description: 'Khóa học đã được tạo thành công.',
    type: CourseEntity,
  })
  async create(@Body() createCourseDto: CreateCourseDto, @Request() req) {
    return this.coursesService.create(createCourseDto, req.user);
  }

  @Get()
  @RequirePermissions(['courses.read'])
  @ApiOperation({ 
    summary: 'Lấy danh sách khóa học với bộ lọc và phân trang',
    description: 'Truy xuất danh sách khóa học với các tùy chọn lọc theo tên, trạng thái, giảng viên, v.v.'
  })
  @ApiOkResponse({
    description: 'Danh sách khóa học được truy xuất thành công.',
    type: [CourseEntity],
  })
  async findAll(@Query() query: CourseQueryDto, @Request() req) {
    return this.coursesService.findAll(query, req.user);
  }

  @Get('statistics')
  @RequirePermissions(['courses.statistics'])
  @ApiOperation({ summary: 'Lấy thống kê khóa học' })
  @ApiOkResponse({
    description: 'Course statistics retrieved successfully.',
  })
  async getStatistics(@Request() req) {
    return this.coursesService.getStatistics(req.user);
  }

  @Get(':id')
  @RequirePermissions(['courses.read'])
  @ApiOperation({ summary: 'Lấy khóa học theo ID' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'Course retrieved successfully.',
    type: CourseEntity,
  })
  async findOne(@Param('id') id: string, @Request() req, @Query('includeDetails') includeDetails?: boolean) {
    return this.coursesService.findOne(id, includeDetails, req.user);
  }

  @Patch(':id')
  @RequirePermissions(['courses.update'])
  @ApiOperation({ summary: 'Cập nhật khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'The course has been successfully updated.',
    type: CourseEntity,
  })
  async update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @Request() req,
  ) {
    return this.coursesService.update(id, updateCourseDto, req.user);
  }

  @Delete(':id')
  @RequirePermissions(['courses.delete'])
  @ApiOperation({ summary: 'Xóa khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOkResponse({
    description: 'The course has been successfully deleted.',
  })
  async remove(@Param('id') id: string, @Request() req) {
    return this.coursesService.remove(id, req.user);
  }

  @Post(':id/publish')
  @RequireOrgAdmin()
  @ApiOperation({ summary: 'Xuất bản khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'The course has been successfully published.',
    type: CourseEntity,
  })
  async publish(@Param('id') id: string, @Request() req) {
    return this.coursesService.publish(id, req.user);
  }

  @Post(':id/archive')
  @RequireOrgAdmin()
  @ApiOperation({ summary: 'Lưu trữ khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'The course has been successfully archived.',
    type: CourseEntity,
  })
  async archive(@Param('id') id: string, @Request() req) {
    return this.coursesService.archive(id, req.user);
  }

  @Post(':id/enroll')
  @RequirePermissions(['courses.enroll'])
  @ApiOperation({ summary: 'Đăng ký người dùng vào khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiCreatedResponse({
    description: 'User has been successfully enrolled in the course.',
  })
  async enroll(
    @Param('id') courseId: string,
    @Body() enrollmentDto: CourseEnrollmentDto,
    @Request() req,
  ) {
    return this.coursesService.enroll(courseId, enrollmentDto, req.user);
  }

  @Get(':id/enrollments')
  @RequirePermissions(['courses.manage'])
  @ApiOperation({ summary: 'Lấy danh sách đăng ký của khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'Course enrollments retrieved successfully.',
  })
  async getEnrollments(@Param('id') courseId: string, @Request() req) {
    return this.coursesService.getEnrollments(courseId, req.user);
  }

  @Get(':id/sections')
  @RequirePermissions(['courses.read'])
  @ApiOperation({ summary: 'Lấy danh sách chương của khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiOkResponse({
    description: 'Course sections retrieved successfully.',
  })
  async getSections(@Param('id') courseId: string, @Request() req) {
    return this.coursesService.getSections(courseId, req.user);
  }

  @Post(':id/sections')
  @RequirePermissions(['courses.update'])
  @ApiOperation({ summary: 'Thêm chương vào khóa học' })
  @ApiParam({ name: 'id', type: 'string', description: 'Course ID' })
  @ApiCreatedResponse({
    description: 'Section has been successfully added to the course.',
  })
  async addSection(
    @Param('id') courseId: string,
    @Body() sectionDto: CourseSectionDto,
    @Request() req,
  ) {
    return this.coursesService.addSection(courseId, sectionDto, req.user);
  }
}