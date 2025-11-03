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
import { RequirePermissions, RequireSuperAdmin, AllowCrossOrg } from '../common/decorators/permissions.decorator';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/organization.dto';
import { UpdateOrganizationDto } from './dto/organization.dto';
import { OrganizationQueryDto } from './dto/organization.dto';
import { OrganizationEntity } from './entities/organization.entity';

@Controller('organizations')
@UseGuards(JwtAuthGuard, OrganizationGuard, RolePermissionGuard)
@ApiTags('5. Tổ chức')
@ApiBearerAuth('JWT-auth')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @RequireSuperAdmin()
  @ApiOperation({ summary: 'Tạo tổ chức mới' })
  @ApiCreatedResponse({
    description: 'The organization has been successfully created.',
    type: OrganizationEntity,
  })
  async create(@Body() createOrganizationDto: CreateOrganizationDto, @Request() req) {
    return this.organizationsService.create(createOrganizationDto, req.user);
  }

  @Get()
  @RequirePermissions(['organizations.read'])
  @AllowCrossOrg()
  @ApiOperation({ summary: 'Lấy danh sách tổ chức với bộ lọc' })
  @ApiOkResponse({
    description: 'List of organizations retrieved successfully.',
    type: [OrganizationEntity],
  })
  async findAll(@Query() query: OrganizationQueryDto, @Request() req) {
    return this.organizationsService.findAll(query, req.user);
  }

  @Get('statistics')
  @RequirePermissions(['organizations.statistics'])
  @AllowCrossOrg()
  @ApiOperation({ summary: 'Lấy thống kê tổ chức' })
  @ApiOkResponse({
    description: 'Organization statistics retrieved successfully.',
  })
  async getStatistics(@Request() req) {
    return this.organizationsService.getStatistics(req.user);
  }

  @Get(':id')
  @RequirePermissions(['organizations.read'])
  @ApiOperation({ summary: 'Lấy tổ chức theo ID' })
  @ApiParam({ name: 'id', type: 'string', description: 'Organization ID' })
  @ApiOkResponse({
    description: 'Organization retrieved successfully.',
    type: OrganizationEntity,
  })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.organizationsService.findOne(id, req.user);
  }

  @Patch(':id')
  @RequirePermissions(['organizations.update'])
  @ApiOperation({ summary: 'Cập nhật tổ chức' })
  @ApiParam({ name: 'id', type: 'string', description: 'Organization ID' })
  @ApiOkResponse({
    description: 'The organization has been successfully updated.',
    type: OrganizationEntity,
  })
  async update(
    @Param('id') id: string,
    @Body() updateOrganizationDto: UpdateOrganizationDto,
    @Request() req,
  ) {
    return this.organizationsService.update(id, updateOrganizationDto, req.user);
  }

  @Delete(':id')
  @RequireSuperAdmin()
  @ApiOperation({ summary: 'Xóa tổ chức' })
  @ApiParam({ name: 'id', type: 'string', description: 'Organization ID' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOkResponse({
    description: 'The organization has been successfully deleted.',
  })
  async remove(@Param('id') id: string, @Request() req) {
    return this.organizationsService.remove(id, req.user);
  }
}