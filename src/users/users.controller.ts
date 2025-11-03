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
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiExtraModels,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrganizationGuard } from '../common/guards/organization.guard';
import { RolePermissionGuard } from '../common/guards/role-permission.guard';
import { RequirePermissions, RequireOrgAdmin, RequireSuperAdmin } from '../common/decorators/permissions.decorator';
import { UsersService } from './users.service';
import {
  CreateUserDto,
  UpdateUserDto,
  ChangePasswordDto,
  AssignRolesDto,
  ChangeStatusDto,
  UserQueryDto,
} from './dto/user.dto';
import { UserEntity } from './entities/user.entity';

@ApiTags('2. Người dùng')
@Controller({ path: 'users', version: '1' })
@UseGuards(JwtAuthGuard, OrganizationGuard, RolePermissionGuard)
@ApiExtraModels(UserEntity)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermissions(['users.create'])
  @ApiOperation({
    summary: 'Tạo người dùng mới',
    description: 'Tạo tài khoản người dùng mới với thông tin được cung cấp. Có thể gán vai trò trong quá trình tạo.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tạo người dùng thành công',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc validation thất bại',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Người dùng với email hoặc tên đăng nhập đã tồn tại',
  })
  async create(@Body() createUserDto: CreateUserDto, @Request() req): Promise<UserEntity> {
    return this.usersService.create(createUserDto, req.user.organizationId);
  }

  @Get()
  @RequirePermissions(['users.read'])
  @ApiOperation({
    summary: 'Lấy danh sách người dùng với bộ lọc và phân trang',
    description: 'Truy xuất danh sách người dùng có phân trang với tùy chọn lọc theo từ khóa tìm kiếm, trạng thái, tổ chức, vai trò, v.v.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lấy danh sách người dùng thành công',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserEntity' },
        },
        pagination: {
          type: 'object',
          properties: {
            currentPage: { type: 'number', example: 1 },
            totalPages: { type: 'number', example: 5 },
            totalCount: { type: 'number', example: 48 },
            limit: { type: 'number', example: 10 },
            hasNextPage: { type: 'boolean', example: true },
            hasPreviousPage: { type: 'boolean', example: false },
          },
        },
      },
    },
  })
  @ApiQuery({ name: 'search', required: false, description: 'Search in name, email, or username' })
  @ApiQuery({ name: 'statusId', required: false, type: Number, description: 'Filter by user status ID' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter by organization ID' })
  @ApiQuery({ name: 'roleId', required: false, description: 'Filter by role ID' })
  @ApiQuery({ name: 'emailVerified', required: false, type: Boolean, description: 'Filter by email verification status' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10, max: 100)' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['createdAt', 'updatedAt', 'fullName', 'email', 'lastLogin'], description: 'Sort field' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  async findAll(@Query(ValidationPipe) query: UserQueryDto, @Request() req) {
    return this.usersService.findAll(query, req.user);
  }

  @Get('statistics')
  @RequirePermissions(['users.statistics'])
  @ApiOperation({
    summary: 'Lấy thống kê người dùng',
    description: 'Lấy thống kê toàn diện về người dùng bao gồm số lượng, tỷ lệ xác thực và đăng ký gần đây.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lấy thống kê người dùng thành công',
    schema: {
      type: 'object',
      properties: {
        totalUsers: { type: 'number', example: 156 },
        activeUsers: { type: 'number', example: 143 },
        pendingUsers: { type: 'number', example: 8 },
        suspendedUsers: { type: 'number', example: 5 },
        verifiedEmails: { type: 'number', example: 134 },
        twoFactorEnabled: { type: 'number', example: 67 },
        verificationRate: { type: 'number', example: 85.9 },
        securityRate: { type: 'number', example: 43.0 },
        recentUsers: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              fullName: { type: 'string' },
              email: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              status: { type: 'object' },
            },
          },
        },
      },
    },
  })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter statistics by organization' })
  async getStatistics(@Request() req, @Query('organizationId') organizationId?: string) {
    return this.usersService.getStatistics(organizationId || req.user.organizationId, req.user);
  }

  @Get(':id')
  @RequirePermissions(['users.read'])
  @ApiOperation({
    summary: 'Lấy thông tin người dùng theo ID',
    description: 'Truy xuất thông tin chi tiết về một người dùng cụ thể bao gồm hồ sơ, vai trò và tổ chức của họ.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tìm thấy và trả về người dùng thành công',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy người dùng',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Định dạng UUID không hợp lệ',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req): Promise<UserEntity> {
    return this.usersService.findOne(id, req.user);
  }

  @Patch(':id')
  @RequirePermissions(['users.update'])
  @ApiOperation({
    summary: 'Cập nhật thông tin người dùng',
    description: 'Cập nhật thông tin hồ sơ người dùng, trạng thái hoặc các chi tiết tài khoản khác. Hỗ trợ cập nhật từng phần.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cập nhật người dùng thành công',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy người dùng',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc validation thất bại',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email or username already exists',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req,
  ): Promise<UserEntity> {
    return this.usersService.update(id, updateUserDto, req.user);
  }

  @Delete(':id')
  @RequirePermissions(['users.delete'])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Vô hiệu hóa tài khoản người dùng',
    description: 'Xóa mềm tài khoản người dùng bằng cách thay đổi trạng thái thành vô hiệu hóa. Dữ liệu người dùng được bảo toàn nhưng tài khoản trở thành không hoạt động.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Vô hiệu hóa người dùng thành công',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'User successfully deactivated' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed to deactivate user',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string, @Request() req): Promise<{ message: string }> {
    return this.usersService.remove(id, req.user);
  }

  @Post(':id/change-password')
  @RequirePermissions(['users.update'])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Thay đổi mật khẩu người dùng',
    description: 'Cho phép người dùng thay đổi mật khẩu bằng cách cung cấp mật khẩu hiện tại và mật khẩu mới.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Thay đổi mật khẩu thành công',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Password successfully changed' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Current password is incorrect',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid password format',
  })
  async changePassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changePasswordDto: ChangePasswordDto,
    @Request() req,
  ): Promise<{ message: string }> {
    return this.usersService.changePassword(id, changePasswordDto, req.user);
  }

  @Post(':id/roles')
  @RequireOrgAdmin()
  @ApiOperation({
    summary: 'Gán vai trò cho người dùng',
    description: 'Gán một hoặc nhiều vai trò cho người dùng. Có thể thêm vào vai trò hiện có hoặc thay thế tất cả vai trò hiện có.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Gán vai trò thành công',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User or role not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid role IDs provided',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Cannot assign roles from different organizations',
  })
  async assignRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignRolesDto: AssignRolesDto,
    @Request() req,
  ): Promise<UserEntity> {
    return this.usersService.assignRoles(id, assignRolesDto, req.user);
  }

  @Post(':id/status')
  @RequireOrgAdmin()
  @ApiOperation({
    summary: 'Thay đổi trạng thái người dùng',
    description: 'Thay đổi trạng thái tài khoản người dùng (hoạt động, chờ xử lý, tạm ngưng, v.v.) với lý do tùy chọn.',
  })
  @ApiParam({ name: 'id', description: 'UUID người dùng', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User status changed successfully',
    type: UserEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid status ID',
  })
  async changeStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changeStatusDto: ChangeStatusDto,
    @Request() req,
  ): Promise<UserEntity> {
    return this.usersService.changeStatus(id, changeStatusDto, req.user);
  }
}