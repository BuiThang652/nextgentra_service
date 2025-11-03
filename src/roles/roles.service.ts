import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import { 
  CreateRoleDto, 
  UpdateRoleDto, 
  DuplicateRoleDto, 
  RoleQueryDto, 
  PermissionCheckDto, 
  BulkPermissionUpdateDto 
} from './dto/role.dto';
import { RoleEntity } from './entities/role.entity';
import { UserContext } from '../common/utils/super-admin.util';
import { SuperAdminUtil } from '../common/utils/super-admin.util';
import { Prisma } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLoggerService,
  ) {}

  async create(createRoleDto: CreateRoleDto, userContext: UserContext): Promise<RoleEntity> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, createRoleDto.organizationId, true);
    // Check if role name exists in the same organization
    if (createRoleDto.organizationId) {
      const existingRole = await this.prisma.role.findFirst({
        where: {
          name: createRoleDto.name,
          organizationId: createRoleDto.organizationId,
        },
      });

      if (existingRole) {
        throw new ConflictException('Role with this name already exists in the organization');
      }
    }

    // Validate role group exists
    if (createRoleDto.roleGroupId) {
      const roleGroup = await this.prisma.roleGroup.findUnique({
        where: { id: createRoleDto.roleGroupId },
      });

      if (!roleGroup) {
        throw new NotFoundException('Role group not found');
      }
    }

    const role = await this.prisma.role.create({
      data: {
        name: createRoleDto.name,
        description: createRoleDto.description,
        roleGroupId: createRoleDto.roleGroupId,
        organizationId: createRoleDto.organizationId,
        isSystemRole: createRoleDto.isSystemRole || false,
        permissions: createRoleDto.permissions || {},
      },
      include: {
        roleGroup: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return new RoleEntity({
      ...role,
      permissions: typeof role.permissions === 'string' 
        ? JSON.parse(role.permissions) 
        : role.permissions
    });
  }

  async findAll(query: RoleQueryDto = {}, userContext: UserContext) {
    const {
      search,
      organizationId,
      roleGroupId,
      isSystemRole,
      hasPermission,
      includeUserCount,
      includeUsers,
      page = 1,
      limit = 10,
      sortBy = 'name',
      sortOrder = 'asc',
    } = query;

    // Build where clause with organization filtering
    const where: Prisma.RoleWhereInput = SuperAdminUtil.buildOrgWhereClause(userContext, false);

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (organizationId) {
      where.organizationId = organizationId;
    }

    if (roleGroupId) {
      where.roleGroupId = roleGroupId;
    }

    if (isSystemRole !== undefined) {
      where.isSystemRole = isSystemRole;
    }

    if (hasPermission) {
      const [resource, action] = hasPermission.split('.');
      if (resource && action) {
        where.permissions = {
          path: [resource, action],
          equals: true,
        };
      }
    }

    // Build order by
    const orderBy: Prisma.RoleOrderByWithRelationInput = {};
    if (sortBy === 'name') {
      orderBy.name = sortOrder;
    } else if (sortBy === 'createdAt') {
      orderBy.createdAt = sortOrder;
    }

    const skip = (page - 1) * limit;

    const [roles, totalCount] = await Promise.all([
      this.prisma.role.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          roleGroup: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
          organization: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          ...(includeUsers && {
            userRoles: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    fullName: true,
                  },
                },
              },
            },
          }),
        },
      }),
      this.prisma.role.count({ where }),
    ]);

    const data = roles.map((role) => {
      const roleEntity = new RoleEntity({
        ...role,
        permissions: typeof role.permissions === 'string' 
          ? JSON.parse(role.permissions) 
          : role.permissions
      });

      if (includeUsers && role.userRoles) {
        (roleEntity as any).users = role.userRoles.map((ur: any) => ({
          id: ur.user.id,
          fullName: ur.user.fullName,
          email: ur.user.email,
          assignedAt: ur.assignedAt,
        }));
      }

      if (includeUserCount) {
        (roleEntity as any).userCount = role.userRoles?.length || 0;
      }

      return roleEntity;
    });

    const totalPages = Math.ceil(totalCount / limit);

    return {
      data,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string, includeUsers = false, userContext: UserContext): Promise<RoleEntity> {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        roleGroup: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        ...(includeUsers && {
          userRoles: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  fullName: true,
                },
              },
            },
          },
        }),
      },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, role.organizationId, false);

    const roleEntity = new RoleEntity({
      ...role,
      permissions: typeof role.permissions === 'string' 
        ? JSON.parse(role.permissions) 
        : role.permissions
    });

    if (includeUsers && role.userRoles) {
      (roleEntity as any).users = role.userRoles.map((ur: any) => ({
        id: ur.user.id,
        fullName: ur.user.fullName,
        email: ur.user.email,
        assignedAt: ur.assignedAt,
      }));
    }

    return roleEntity;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto, userContext: UserContext): Promise<RoleEntity> {
    const existingRole = await this.prisma.role.findUnique({
      where: { id },
    });

    if (!existingRole) {
      throw new NotFoundException('Role not found');
    }

    // Cannot modify system roles
    if (existingRole.isSystemRole) {
      throw new ForbiddenException('Cannot modify system roles');
    }

    // Check name uniqueness if name is being changed
    if (updateRoleDto.name && updateRoleDto.name !== existingRole.name) {
      const nameExists = await this.prisma.role.findFirst({
        where: {
          name: updateRoleDto.name,
          organizationId: existingRole.organizationId,
          id: { not: id },
        },
      });

      if (nameExists) {
        throw new ConflictException('Role name already exists');
      }
    }

    // Validate role group exists if being changed
    if (updateRoleDto.roleGroupId) {
      const roleGroup = await this.prisma.roleGroup.findUnique({
        where: { id: updateRoleDto.roleGroupId },
      });

      if (!roleGroup) {
        throw new NotFoundException('Role group not found');
      }
    }

    const updatedRole = await this.prisma.role.update({
      where: { id },
      data: {
        ...(updateRoleDto.name && { name: updateRoleDto.name }),
        ...(updateRoleDto.description !== undefined && { description: updateRoleDto.description }),
        ...(updateRoleDto.roleGroupId && { roleGroupId: updateRoleDto.roleGroupId }),
        ...(updateRoleDto.permissions && { permissions: updateRoleDto.permissions }),
      },
      include: {
        roleGroup: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return new RoleEntity({
      ...updatedRole,
      permissions: typeof updatedRole.permissions === 'string' 
        ? JSON.parse(updatedRole.permissions) 
        : updatedRole.permissions
    });
  }

  async remove(id: string, userContext: UserContext): Promise<{ message: string }> {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        userRoles: true,
      },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Cannot delete system roles
    if (role.isSystemRole) {
      throw new ForbiddenException('Cannot delete system roles');
    }

    // Cannot delete role that is assigned to users
    const userCount = await this.prisma.userRole.count({
      where: { roleId: id },
    });

    if (userCount > 0) {
      throw new BadRequestException('Cannot delete role that is assigned to users');
    }

    await this.prisma.role.delete({
      where: { id },
    });

    return { message: 'Role successfully deleted' };
  }

  async duplicate(id: string, duplicateRoleDto: DuplicateRoleDto, userContext: UserContext): Promise<RoleEntity> {
    const sourceRole = await this.prisma.role.findUnique({
      where: { id },
    });

    if (!sourceRole) {
      throw new NotFoundException('Source role not found');
    }

    // Check if new name already exists
    const nameExists = await this.prisma.role.findFirst({
      where: {
        name: duplicateRoleDto.name,
        organizationId: sourceRole.organizationId,
      },
    });

    if (nameExists) {
      throw new ConflictException('Role name already exists');
    }

    // Merge permissions
    let permissions = typeof sourceRole.permissions === 'string' 
      ? JSON.parse(sourceRole.permissions) 
      : sourceRole.permissions;
      
    if (duplicateRoleDto.permissionOverrides) {
      permissions = {
        ...permissions,
        ...duplicateRoleDto.permissionOverrides,
      };
    }

    const newRole = await this.prisma.role.create({
      data: {
        name: duplicateRoleDto.name,
        description: duplicateRoleDto.description || `Copy of ${sourceRole.name}`,
        roleGroupId: sourceRole.roleGroupId,
        organizationId: sourceRole.organizationId,
        isSystemRole: false, // Duplicated roles are never system roles
        permissions,
      },
      include: {
        roleGroup: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        organization: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    return new RoleEntity({
      ...newRole,
      permissions: typeof newRole.permissions === 'string' 
        ? JSON.parse(newRole.permissions) 
        : newRole.permissions
    });
  }

  async checkPermission(id: string, permissionCheckDto: PermissionCheckDto, userContext: UserContext): Promise<boolean> {
    const role = await this.prisma.role.findUnique({
      where: { id },
      select: { permissions: true },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const permissions = typeof role.permissions === 'string' 
      ? JSON.parse(role.permissions) 
      : role.permissions;

    const { resource, action } = permissionCheckDto;

    // Check wildcard permissions
    if (permissions['*'] && permissions['*']['*']) {
      return true;
    }

    // Check resource-specific permissions
    if (permissions[resource]) {
      // Check wildcard action for resource
      if (permissions[resource]['*']) {
        return true;
      }
      
      // Check specific action
      return Boolean(permissions[resource][action]);
    }

    return false;
  }

  async bulkUpdatePermissions(bulkUpdateDto: BulkPermissionUpdateDto, userContext: UserContext): Promise<RoleEntity[]> {
    const { roleIds, permissions } = bulkUpdateDto;

    // Check that all roles exist and none are system roles
    const roles = await this.prisma.role.findMany({
      where: { 
        id: { in: roleIds },
        isSystemRole: false, // Exclude system roles
      },
    });

    if (roles.length !== roleIds.length) {
      throw new BadRequestException('Some roles not found or are system roles');
    }

    // Update permissions for all roles
    const updatedRoles = await Promise.all(
      roleIds.map(roleId =>
        this.prisma.role.update({
          where: { id: roleId },
          data: { permissions },
          include: {
            roleGroup: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
            organization: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        })
      )
    );

    return updatedRoles.map((role) => new RoleEntity({
      ...role,
      permissions: typeof role.permissions === 'string' 
        ? JSON.parse(role.permissions) 
        : role.permissions
    }));
  }

  async getStatistics(organizationId: string, userContext: UserContext) {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, organizationId, false);
    
    const where: Prisma.RoleWhereInput = { organizationId };

    const [
      totalRoles,
      systemRoles,
      customRoles,
      rolesWithUsers,
      mostUsedRoles,
    ] = await Promise.all([
      this.prisma.role.count({ where }),
      this.prisma.role.count({ where: { ...where, isSystemRole: true } }),
      this.prisma.role.count({ where: { ...where, isSystemRole: false } }),
      this.prisma.role.count({
        where: {
          ...where,
          userRoles: { some: {} },
        },
      }),
      this.prisma.role.findMany({
        where,
        include: {
          _count: {
            select: { userRoles: true },
          },
        },
        orderBy: {
          userRoles: { _count: 'desc' },
        },
        take: 5,
      }),
    ]);

    return {
      totalRoles,
      systemRoles,
      customRoles,
      rolesWithUsers,
      unusedRoles: totalRoles - rolesWithUsers,
      mostUsedRoles: mostUsedRoles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystemRole: role.isSystemRole,
        userCount: role._count.userRoles,
      })),
    };
  }

  async getPermissionsTemplate(): Promise<Record<string, string[]>> {
    return {
      users: ['read', 'create', 'update', 'delete'],
      roles: ['read', 'create', 'update', 'delete'],
      courses: ['read', 'create', 'update', 'delete', 'publish'],
      lessons: ['read', 'create', 'update', 'delete', 'publish'],
      assignments: ['read', 'create', 'update', 'delete', 'grade'],
      questions: ['read', 'create', 'update', 'delete'],
      classes: ['read', 'create', 'update', 'delete', 'manage_students'],
      organizations: ['read', 'update'],
      reports: ['read', 'export'],
      analytics: ['read', 'advanced'],
      system: ['read', 'configure'],
    };
  }

  private async logActivity(
    activityType: string,
    objectType: string,
    objectId: string,
    details: any = {}
  ): Promise<void> {
    try {
      await this.prisma.userActivity.create({
        data: {
          userId: 'system', // Would be replaced with actual user ID from context
          activityType,
          objectType,
          objectId,
          details,
        },
      });
    } catch (error) {
      // Log activity errors silently to not disrupt main operations
      this.logger.warn('Failed to log activity: ' + error.message, 'RolesService');
    }
  }
}