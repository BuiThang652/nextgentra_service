import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe,
  ParseBoolPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiExtraModels,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OrganizationGuard } from '../common/guards/organization.guard';
import { RolePermissionGuard } from '../common/guards/role-permission.guard';
import { RequirePermissions, RequireOrgAdmin, RequireSuperAdmin, AllowCrossOrg } from '../common/decorators/permissions.decorator';
import { RolesService } from './roles.service';
import {
  CreateRoleDto,
  UpdateRoleDto,
  DuplicateRoleDto,
  RoleQueryDto,
  PermissionCheckDto,
  BulkPermissionUpdateDto,
} from './dto/role.dto';
import { RoleEntity } from './entities/role.entity';

@ApiTags('6. Vai trò')
@Controller({ path: 'roles', version: '1' })
@UseGuards(JwtAuthGuard, OrganizationGuard, RolePermissionGuard)
@ApiExtraModels(RoleEntity)
@ApiBearerAuth('JWT-auth')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @RequireOrgAdmin()
  @ApiOperation({
    summary: 'Tạo vai trò mới',
    description: 'Tạo vai trò mới với quyền hạn cụ thể cho tổ chức. Chỉ Super Admin mới có thể tạo system roles.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tạo vai trò thành công',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc validation thất bại',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Vai trò với tên này đã tồn tại trong tổ chức',
  })
  async create(@Body() createRoleDto: CreateRoleDto, @Request() req): Promise<RoleEntity> {
    return this.rolesService.create(createRoleDto, req.user);
  }

  @Get()
  @RequirePermissions(['roles.read'])
  @ApiOperation({
    summary: 'Lấy danh sách vai trò với bộ lọc và phân trang',
    description: 'Truy xuất danh sách vai trò có phân trang với tùy chọn lọc theo tổ chức, quyền hạn và các tiêu chí khác.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lấy danh sách vai trò thành công',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/RoleEntity' },
        },
        pagination: {
          type: 'object',
          properties: {
            currentPage: { type: 'number', example: 1 },
            totalPages: { type: 'number', example: 3 },
            totalCount: { type: 'number', example: 25 },
            limit: { type: 'number', example: 10 },
            hasNextPage: { type: 'boolean', example: true },
            hasPreviousPage: { type: 'boolean', example: false },
          },
        },
      },
    },
  })
  @ApiQuery({ name: 'search', required: false, description: 'Search in role name or description' })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter by organization ID' })
  @ApiQuery({ name: 'roleGroupId', required: false, description: 'Filter by role group ID' })
  @ApiQuery({ name: 'isSystemRole', required: false, type: Boolean, description: 'Filter by system role status' })
  @ApiQuery({ name: 'hasPermission', required: false, description: 'Filter by specific permission (e.g., "users.create")' })
  @ApiQuery({ name: 'includeUserCount', required: false, type: Boolean, description: 'Include user count in response' })
  @ApiQuery({ name: 'includeUsers', required: false, type: Boolean, description: 'Include users list in response' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10, max: 100)' })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['name', 'createdAt', 'userCount'], description: 'Sort field' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  async findAll(@Query(ValidationPipe) query: RoleQueryDto, @Request() req) {
    return this.rolesService.findAll(query, req.user);
  }

  @Get('statistics')
  @RequirePermissions(['roles.statistics'])
  @AllowCrossOrg()
  @ApiOperation({
    summary: 'Lấy thống kê vai trò',
    description: 'Lấy thống kê toàn diện về vai trò bao gồm số lượng, mức độ sử dụng và vai trò phổ biến nhất.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lấy thống kê vai trò thành công',
  })
  @ApiQuery({ name: 'organizationId', required: false, description: 'Filter statistics by organization' })
  async getStatistics(@Request() req, @Query('organizationId') organizationId?: string) {
    return this.rolesService.getStatistics(organizationId || req.user.organizationId, req.user);
  }

  @Get('permissions-template')
  @RequirePermissions(['roles.read'])
  @ApiOperation({
    summary: 'Lấy mẫu quyền hạn',
    description: 'Lấy mẫu của tất cả quyền hạn và tài nguyên có sẵn để tạo vai trò.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lấy mẫu quyền hạn thành công',
  })
  async getPermissionsTemplate(): Promise<Record<string, string[]>> {
    return this.rolesService.getPermissionsTemplate();
  }

  @Get(':id')
  @RequirePermissions(['roles.read'])
  @ApiOperation({
    summary: 'Lấy vai trò theo ID',
    description: 'Truy xuất thông tin chi tiết về vai trò cụ thể bao gồm quyền hạn và tùy chọn hiển thị người dùng được gán.',
  })
  @ApiParam({ name: 'id', description: 'Role UUID', example: '10000000-0000-0000-0000-000000000003' })
  @ApiQuery({ name: 'includeUsers', required: false, type: Boolean, description: 'Include assigned users in response' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tìm thấy vai trò và trả về thành công',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy vai trò',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Định dạng UUID không hợp lệ',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('includeUsers', new ParseBoolPipe({ optional: true })) includeUsers = false,
    @Request() req,
  ): Promise<RoleEntity> {
    return this.rolesService.findOne(id, includeUsers, req.user);
  }

  @Patch(':id')
  @RequirePermissions(['roles.update'])
  @ApiOperation({
    summary: 'Cập nhật thông tin vai trò',
    description: 'Cập nhật tên vai trò, mô tả, quyền hạn hoặc thuộc tính khác. Không thể sửa đổi system roles.',
  })
  @ApiParam({ name: 'id', description: 'Role UUID', example: '10000000-0000-0000-0000-000000000003' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cập nhật vai trò thành công',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy vai trò',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc validation thất bại',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Tên vai trò đã tồn tại',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Không thể sửa đổi system roles',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @Request() req,
  ): Promise<RoleEntity> {
    return this.rolesService.update(id, updateRoleDto, req.user);
  }

  @Delete(':id')
  @RequireOrgAdmin()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xóa vai trò',
    description: 'Xóa vai trò vĩnh viễn. Không thể xóa system roles. Vai trò không được gán cho bất kỳ người dùng nào.',
  })
  @ApiParam({ name: 'id', description: 'Role UUID', example: '10000000-0000-0000-0000-000000000003' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Xóa vai trò thành công',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy vai trò',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Vai trò đang được gán cho người dùng và không thể xóa',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Không thể xóa system roles',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string, @Request() req): Promise<{ message: string }> {
    return this.rolesService.remove(id, req.user);
  }

  @Post(':id/duplicate')
  @RequirePermissions(['roles.create'])
  @ApiOperation({
    summary: 'Sao chép vai trò',
    description: 'Tạo bản sao của vai trò hiện có với tùy chọn sửa đổi quyền hạn và tên mới.',
  })
  @ApiParam({ name: 'id', description: 'Source role UUID', example: '10000000-0000-0000-0000-000000000003' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Sao chép vai trò thành công',
    type: RoleEntity,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy vai trò nguồn',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc validation thất bại',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Tên vai trò đã tồn tại',
  })
  async duplicate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() duplicateRoleDto: DuplicateRoleDto,
    @Request() req,
  ): Promise<RoleEntity> {
    return this.rolesService.duplicate(id, duplicateRoleDto, req.user);
  }

  @Post(':id/check-permission')
  @RequirePermissions(['roles.read'])
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Kiểm tra quyền hạn vai trò',
    description: 'Kiểm tra xem vai trò có quyền hạn cụ thể cho tài nguyên và hành động không.',
  })
  @ApiParam({ name: 'id', description: 'Role UUID', example: '10000000-0000-0000-0000-000000000003' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Kiểm tra quyền hạn hoàn tất',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Không tìm thấy vai trò',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Dữ liệu kiểm tra quyền hạn không hợp lệ',
  })
  async checkPermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() permissionCheckDto: PermissionCheckDto,
    @Request() req,
  ): Promise<{ hasPermission: boolean; resource: string; action: string }> {
    const hasPermission = await this.rolesService.checkPermission(id, permissionCheckDto, req.user);
    return {
      hasPermission,
      resource: permissionCheckDto.resource,
      action: permissionCheckDto.action,
    };
  }

  @Post('bulk-update-permissions')
  @RequireSuperAdmin()
  @ApiOperation({
    summary: 'Cập nhật quyền hạn hàng loạt',
    description: 'Cập nhật quyền hạn cho nhiều vai trò cùng lúc. System roles bị loại trừ khỏi cập nhật hàng loạt.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Cập nhật quyền hạn thành công cho tất cả vai trò',
    type: [RoleEntity],
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'ID vai trò không hợp lệ hoặc dữ liệu quyền hạn',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Không thể sửa đổi quyền hạn cho system roles',
  })
  async bulkUpdatePermissions(
    @Body() bulkUpdateDto: BulkPermissionUpdateDto,
    @Request() req,
  ): Promise<RoleEntity[]> {
    return this.rolesService.bulkUpdatePermissions(bulkUpdateDto, req.user);
  }
}