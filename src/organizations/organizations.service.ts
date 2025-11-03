import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import { CreateOrganizationDto, UpdateOrganizationDto, OrganizationQueryDto } from './dto/organization.dto';
import { OrganizationEntity } from './entities/organization.entity';
import { SuperAdminUtil, UserContext } from '../common/utils/super-admin.util';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLoggerService,
  ) {}

  async create(createOrganizationDto: CreateOrganizationDto, user: UserContext): Promise<OrganizationEntity> {
    // Only Super Admin can create organizations
    if (!SuperAdminUtil.isSuperAdmin(user)) {
      throw new BadRequestException('Chỉ Super Admin mới có thể tạo tổ chức mới');
    }

    try {
      // Check if organization code already exists
      const existingOrg = await this.prisma.organization.findUnique({
        where: { code: createOrganizationDto.code },
      });

      if (existingOrg) {
        throw new ConflictException(`Organization with code '${createOrganizationDto.code}' already exists`);
      }

      const organization = await this.prisma.organization.create({
        data: {
          name: createOrganizationDto.name,
          code: createOrganizationDto.code,
          description: createOrganizationDto.description,
          logoUrl: createOrganizationDto.logoUrl,
          domain: createOrganizationDto.domain,
          settings: createOrganizationDto.settings || {},
          active: createOrganizationDto.active ?? true,
        },
      });

      return new OrganizationEntity({
        ...organization,
        settings: organization.settings as Record<string, any>,
      });
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create organization');
    }
  }

  async findAll(query: OrganizationQueryDto, user: UserContext) {
    const { search, active, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    // Build where clause for organizations - different logic than other entities
    const where: any = {};
    
    // For organizations, apply different filtering logic
    if (!SuperAdminUtil.isSuperAdmin(user)) {
      // Non-super admin can only see their own organization
      where.id = user.organizationId;
    }
    // Super admin can see all organizations (no filter)

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (active !== undefined) {
      where.active = active;
    }

    const [organizations, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: {
              users: true,
              classes: true,
              courses: true,
              roles: true,
            },
          },
        },
      }),
      this.prisma.organization.count({ where }),
    ]);

    const data = organizations.map((org) => new OrganizationEntity({
      ...org,
      settings: org.settings as Record<string, any>,
      userCount: org._count.users,
      classCount: org._count.classes,
      courseCount: org._count.courses,
    }));

    return {
      data,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalCount: total,
        limit,
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(id: string, user: UserContext, includeStats = false): Promise<OrganizationEntity> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(user, id, true);
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            classes: true,
            courses: true,
            roles: true,
            roleGroups: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    let statistics = undefined;
    if (includeStats) {
      // Get detailed statistics
      const [activeUsers, activeCourses, totalLessons] = await Promise.all([
        this.prisma.user.count({
          where: { 
            organizationId: id,
            statusId: 1, // active status
          },
        }),
        this.prisma.course.count({
          where: { 
            organizationId: id,
            status: 'published',
          },
        }),
        this.prisma.lessonTemplate.count({
          where: { organizationId: id },
        }),
      ]);

      statistics = {
        totalUsers: organization._count.users,
        activeUsers,
        totalClasses: organization._count.classes,
        activeCourses,
        totalCourses: organization._count.courses,
        totalRoles: organization._count.roles,
        totalRoleGroups: organization._count.roleGroups,
        totalLessons,
      };
    }

    return new OrganizationEntity({
      ...organization,
      settings: organization.settings as Record<string, any>,
      userCount: organization._count.users,
      classCount: organization._count.classes,
      courseCount: organization._count.courses,
      statistics,
    });
  }

  async update(id: string, updateOrganizationDto: UpdateOrganizationDto, user: UserContext): Promise<OrganizationEntity> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(user, id, true);
    
    // Check if organization exists
    const existingOrg = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!existingOrg) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    try {
      const organization = await this.prisma.organization.update({
        where: { id },
        data: {
          ...updateOrganizationDto,
        },
        include: {
          _count: {
            select: {
              users: true,
              classes: true,
              courses: true,
            },
          },
        },
      });

    return new OrganizationEntity({
      ...organization,
      userCount: organization._count.users,
      classCount: organization._count.classes,
      courseCount: organization._count.courses,
      settings: organization.settings as Record<string, any>,
    });
    } catch (error) {
      throw new BadRequestException('Failed to update organization');
    }
  }

  async remove(id: string, user: UserContext): Promise<{ message: string }> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(user, id, true);
    
    // Check if organization exists
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            classes: true,
            courses: true,
          },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    // Check if organization has dependencies
    if (organization._count.users > 0 || organization._count.classes > 0 || organization._count.courses > 0) {
      throw new BadRequestException(
        'Cannot delete organization with existing users, classes, or courses. Please remove all dependencies first.'
      );
    }

    await this.prisma.organization.delete({
      where: { id },
    });

    return { message: 'Organization deleted successfully' };
  }

  async getStatistics(user: UserContext) {
    // Build where clause based on user permissions
    const userWhere = SuperAdminUtil.isSuperAdmin(user) 
      ? {} 
      : { organizationId: user.organizationId };

    const [
      totalOrganizations,
      activeOrganizations,
      totalUsers,
      totalClasses,
      totalCourses,
      topOrganizations,
    ] = await Promise.all([
      this.prisma.organization.count(),
      this.prisma.organization.count({ where: { active: true } }),
      this.prisma.user.count({ where: userWhere }),
      this.prisma.class.count({ where: userWhere }),
      this.prisma.course.count({ where: userWhere }),
      this.prisma.organization.findMany({
        take: 5,
        orderBy: {
          users: {
            _count: 'desc',
          },
        },
        include: {
          _count: {
            select: {
              users: true,
              courses: true,
              classes: true,
            },
          },
        },
      }),
    ]);

    return {
      totalOrganizations,
      activeOrganizations,
      inactiveOrganizations: totalOrganizations - activeOrganizations,
      totalUsers,
      totalClasses,
      totalCourses,
      averageUsersPerOrg: totalOrganizations > 0 ? Math.round(totalUsers / totalOrganizations) : 0,
      topOrganizations: topOrganizations.map(org => ({
        id: org.id,
        name: org.name,
        code: org.code,
        userCount: org._count.users,
        courseCount: org._count.courses,
        classCount: org._count.classes,
      })),
    };
  }
}