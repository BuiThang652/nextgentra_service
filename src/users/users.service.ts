import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import {
  CreateUserDto,
  UpdateUserDto,
  ChangePasswordDto,
  AssignRolesDto,
  ChangeStatusDto,
  UserQueryDto,
} from './dto/user.dto';
import { UserEntity } from './entities/user.entity';
import { UserContext } from '../common/utils/super-admin.util';
import { SuperAdminUtil } from '../common/utils/super-admin.util';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private logger: AppLoggerService,
  ) {}

  /**
   * Create a new user
   */
  async create(createUserDto: CreateUserDto, userContext: UserContext): Promise<UserEntity> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, createUserDto.organizationId, true);
    
    try {
      // Hash password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(createUserDto.password, saltRounds);

      // Check if email exists within organization
      if (createUserDto.organizationId) {
        const existingUser = await this.prisma.user.findFirst({
          where: {
            email: createUserDto.email,
            organizationId: createUserDto.organizationId,
          },
        });

        if (existingUser) {
          throw new ConflictException(
            'User with this email already exists in the organization',
          );
        }
      }

      // Check if username exists within organization (if provided)
      if (createUserDto.username && createUserDto.organizationId) {
        const existingUsername = await this.prisma.user.findFirst({
          where: {
            username: createUserDto.username,
            organizationId: createUserDto.organizationId,
          },
        });

        if (existingUsername) {
          throw new ConflictException(
            'Username already exists in the organization',
          );
        }
      }

      // Create user
      const userData = {
        ...createUserDto,
        passwordHash,
        twoFactorEnabled: createUserDto.twoFactorMethod !== 'none',
      };
      delete userData.password;
      delete userData.roleIds;

      const user = await this.prisma.user.create({
        data: userData,
        include: {
          status: true,
          organization: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          profile: true,
        },
      });

      // Assign roles if provided
      if (createUserDto.roleIds && createUserDto.roleIds.length > 0) {
        await this.assignRoles(user.id, {
          roleIds: createUserDto.roleIds,
        }, userContext);
      }

      // Log user creation activity
      await this.logUserActivity(user.id, 'user_created', 'user', user.id, {
        createdBy: user.id,
        organizationId: user.organizationId,
      });

      return new UserEntity(user);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      if (error.code === 'P2002') {
        throw new ConflictException('User with this information already exists');
      }
      throw new BadRequestException('Failed to create user: ' + error.message);
    }
  }

  /**
   * Get all users with filtering and pagination
   */
  async findAll(query: UserQueryDto, userContext: UserContext) {
    const { page, limit, search, statusId, organizationId, roleId, emailVerified, sortBy, sortOrder } = query;
    
    const skip = (page - 1) * limit;
    
    // Build where clause with organization filtering
    const where: Prisma.UserWhereInput = SuperAdminUtil.buildOrgWhereClause(userContext, false);

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (statusId) {
      where.statusId = statusId;
    }

    if (organizationId) {
      where.organizationId = organizationId;
    }

    if (emailVerified !== undefined) {
      where.emailVerified = emailVerified;
    }

    if (roleId) {
      where.userRoles = {
        some: {
          roleId: roleId,
        },
      };
    }

    // Build order by
    const orderBy: Prisma.UserOrderByWithRelationInput = {};
    orderBy[sortBy] = sortOrder;

    const [users, totalCount] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          status: true,
          organization: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  permissions: true,
                },
              },
            },
          },
          profile: {
            select: {
              bio: true,
              dateOfBirth: true,
              gender: true,
              city: true,
              country: true,
              occupation: true,
              interests: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      data: users.map(user => {
        const userEntity = new UserEntity(user);
        userEntity.roles = user.userRoles.map(ur => ur.role);
        return userEntity;
      }),
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage,
        hasPreviousPage,
      },
    };
  }

  /**
   * Get user by ID
   */
  async findOne(id: string, userContext: UserContext): Promise<UserEntity> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        status: true,
        organization: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        userRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
                permissions: true,
              },
            },
          },
        },
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, user.organizationId, false);

    const userEntity = new UserEntity(user);
    userEntity.roles = user.userRoles.map(ur => ur.role);
    return userEntity;
  }

  /**
   * Update user
   */
  async update(id: string, updateUserDto: UpdateUserDto, userContext: UserContext): Promise<UserEntity> {
    try {
      // Check if user exists
      const existingUser = await this.findOne(id, userContext);

      // Check email uniqueness if email is being updated
      if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
        const emailExists = await this.prisma.user.findFirst({
          where: {
            email: updateUserDto.email,
            organizationId: existingUser.organizationId,
            id: { not: id },
          },
        });

        if (emailExists) {
          throw new ConflictException('Email already exists in the organization');
        }
      }

      // Check username uniqueness if username is being updated
      if (updateUserDto.username && updateUserDto.username !== existingUser.username) {
        const usernameExists = await this.prisma.user.findFirst({
          where: {
            username: updateUserDto.username,
            organizationId: existingUser.organizationId,
            id: { not: id },
          },
        });

        if (usernameExists) {
          throw new ConflictException('Username already exists in the organization');
        }
      }

      // Update two-factor enabled based on method
      if (updateUserDto.twoFactorMethod !== undefined) {
        updateUserDto.twoFactorEnabled = updateUserDto.twoFactorMethod !== 'none';
      }

      const updatedUser = await this.prisma.user.update({
        where: { id },
        data: updateUserDto,
        include: {
          status: true,
          organization: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  permissions: true,
                },
              },
            },
          },
          profile: true,
        },
      });

      // Log user update activity
      await this.logUserActivity(id, 'user_updated', 'user', id, {
        updatedFields: Object.keys(updateUserDto),
      });

      const userEntity = new UserEntity(updatedUser);
      userEntity.roles = updatedUser.userRoles.map(ur => ur.role);
      return userEntity;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }
      if (error.code === 'P2002') {
        throw new ConflictException('User with this information already exists');
      }
      throw new BadRequestException('Failed to update user: ' + error.message);
    }
  }

  /**
   * Delete user (soft delete by changing status)
   */
  async remove(id: string, userContext: UserContext): Promise<{ message: string }> {
    try {
      const user = await this.findOne(id, userContext);
      
      // Change status to deactivated (assuming statusId 4 is deactivated)
      await this.prisma.user.update({
        where: { id },
        data: {
          statusId: 4, // deactivated
        },
      });

      // Log user deletion activity
      await this.logUserActivity(id, 'user_deactivated', 'user', id, {
        reason: 'User account deactivated',
      });

      return { message: 'User successfully deactivated' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete user: ' + error.message);
    }
  }

  /**
   * Change user password
   */
  async changePassword(id: string, changePasswordDto: ChangePasswordDto, userContext: UserContext): Promise<{ message: string }> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: { passwordHash: true },
      });

      if (!user) {
        throw new NotFoundException(`User with ID "${id}" not found`);
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(
        changePasswordDto.currentPassword,
        user.passwordHash,
      );

      if (!isCurrentPasswordValid) {
        throw new ForbiddenException('Current password is incorrect');
      }

      // Hash new password
      const saltRounds = 12;
      const newPasswordHash = await bcrypt.hash(changePasswordDto.newPassword, saltRounds);

      // Update password
      await this.prisma.user.update({
        where: { id },
        data: {
          passwordHash: newPasswordHash,
        },
      });

      // Log password change activity
      await this.logUserActivity(id, 'password_changed', 'user', id, {
        timestamp: new Date(),
      });

      return { message: 'Password successfully changed' };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException('Failed to change password: ' + error.message);
    }
  }

  /**
   * Assign roles to user
   */
  async assignRoles(id: string, assignRolesDto: AssignRolesDto, userContext: UserContext): Promise<UserEntity> {
    try {
      const user = await this.findOne(id, userContext);

      // Verify all roles exist
      const roles = await this.prisma.role.findMany({
        where: {
          id: { in: assignRolesDto.roleIds },
        },
      });

      if (roles.length !== assignRolesDto.roleIds.length) {
        throw new BadRequestException('One or more roles do not exist');
      }

      // Check organization compatibility
      const invalidRoles = roles.filter(role => 
        role.organizationId && 
        role.organizationId !== user.organizationId
      );

      if (invalidRoles.length > 0) {
        throw new ForbiddenException('Cannot assign roles from different organizations');
      }

      if (assignRolesDto.replace) {
        // Remove all existing roles and add new ones
        await this.prisma.userRole.deleteMany({
          where: { userId: id },
        });
      }

      // Add new roles (use upsert to handle duplicates)
      await Promise.all(
        assignRolesDto.roleIds.map(roleId =>
          this.prisma.userRole.upsert({
            where: {
              userId_roleId: {
                userId: id,
                roleId: roleId,
              },
            },
            create: {
              userId: id,
              roleId: roleId,
            },
            update: {}, // No update needed if already exists
          })
        )
      );

      // Log role assignment activity
      await this.logUserActivity(id, 'roles_assigned', 'user', id, {
        roleIds: assignRolesDto.roleIds,
        replace: assignRolesDto.replace,
      });

      return this.findOne(id, userContext);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new BadRequestException('Failed to assign roles: ' + error.message);
    }
  }

  /**
   * Change user status
   */
  async changeStatus(id: string, changeStatusDto: ChangeStatusDto, userContext: UserContext): Promise<UserEntity> {
    try {
      // Verify user exists
      await this.findOne(id, userContext);

      // Verify status exists
      const status = await this.prisma.userStatus.findUnique({
        where: { id: changeStatusDto.statusId },
      });

      if (!status) {
        throw new BadRequestException('Invalid status ID');
      }

      const updatedUser = await this.prisma.user.update({
        where: { id },
        data: {
          statusId: changeStatusDto.statusId,
        },
        include: {
          status: true,
          organization: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  permissions: true,
                },
              },
            },
          },
          profile: true,
        },
      });

      // Log status change activity
      await this.logUserActivity(id, 'status_changed', 'user', id, {
        newStatusId: changeStatusDto.statusId,
        newStatusName: status.name,
        reason: changeStatusDto.reason,
      });

      const userEntity = new UserEntity(updatedUser);
      userEntity.roles = updatedUser.userRoles.map(ur => ur.role);
      return userEntity;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to change status: ' + error.message);
    }
  }

  /**
   * Get user statistics
   */
  async getStatistics(organizationId: string, userContext: UserContext) {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, organizationId, false);
    
    const where: Prisma.UserWhereInput = { organizationId };

    const [
      totalUsers,
      activeUsers,
      pendingUsers,
      suspendedUsers,
      verifiedEmails,
      twoFactorEnabled,
    ] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.count({ where: { ...where, statusId: 1 } }),
      this.prisma.user.count({ where: { ...where, statusId: 2 } }),
      this.prisma.user.count({ where: { ...where, statusId: 3 } }),
      this.prisma.user.count({ where: { ...where, emailVerified: true } }),
      this.prisma.user.count({ where: { ...where, twoFactorEnabled: true } }),
    ]);

    const recentUsers = await this.prisma.user.findMany({
      where,
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true,
        status: true,
      },
    });

    return {
      totalUsers,
      activeUsers,
      pendingUsers,
      suspendedUsers,
      verifiedEmails,
      twoFactorEnabled,
      verificationRate: totalUsers > 0 ? (verifiedEmails / totalUsers) * 100 : 0,
      securityRate: totalUsers > 0 ? (twoFactorEnabled / totalUsers) * 100 : 0,
      recentUsers,
    };
  }

  /**
   * Log user activity
   */
  private async logUserActivity(
    userId: string,
    activityType: string,
    objectType: string,
    objectId: string,
    details: any,
  ): Promise<void> {
    try {
      await this.prisma.userActivity.create({
        data: {
          userId,
          activityType,
          objectType,
          objectId,
          details,
        },
      });
    } catch (error) {
      // Don't throw error if activity logging fails
      this.logger.error('Failed to log user activity: ' + error.message, '', 'UsersService');
    }
  }
}