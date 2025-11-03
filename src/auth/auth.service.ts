import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import * as bcrypt from 'bcryptjs';
import { LoginDto, AuthResponseDto } from './dto/auth.dto';
import { UserEntity } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly logger: AppLoggerService,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    try {
      const { identifier, password } = loginDto;

      // Determine if identifier is email or username
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isEmail = emailRegex.test(identifier);

      // Build query conditions based on identifier type
      const whereCondition = isEmail 
        ? { email: identifier }
        : { username: identifier };

      // Find user by email or username
      const users = await this.prisma.user.findMany({
        where: whereCondition,
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
          organization: true,
          status: true,
        },
      });

      if (!users || users.length === 0) {
        this.logger.warn(`Login attempt with invalid ${isEmail ? 'email' : 'username'}: ${identifier}`, 'AuthService');
        throw new UnauthorizedException('Thông tin đăng nhập không hợp lệ');
      }

      // For now, take the first active user with this identifier
      // In a multi-tenant system, you might want to include organization in login
      const user = users.find(u => (u as any).status.name === 'active');
      
      if (!user) {
        this.logger.warn(`Login attempt for inactive user: ${identifier}`, 'AuthService');
        throw new UnauthorizedException('Tài khoản chưa được kích hoạt');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        this.logger.warn(`Login attempt with invalid password for user: ${identifier}`, 'AuthService');
        throw new UnauthorizedException('Thông tin đăng nhập không hợp lệ');
      }

      // Generate JWT token with enhanced organization context
      const payload = {
        sub: user.id,
        email: user.email,
        organizationId: user.organizationId,
        roles: (user as any).userRoles.map((ur: any) => ur.role.name),
        permissions: this.aggregatePermissions((user as any).userRoles.map((ur: any) => ur.role)),
        isSuperAdmin: (user as any).userRoles.some((ur: any) => ur.role.name === 'Super Admin'),
        isOrgAdmin: (user as any).userRoles.some((ur: any) => ur.role.name === 'Admin'),
        organization: user.organization ? {
          id: user.organization.id,
          name: user.organization.name,
          code: user.organization.code
        } : null,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      // Update last login timestamp
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      // Log successful login
      this.logger.log(`User ${identifier} logged in successfully`, 'AuthService');

      // Log business event
      this.logger.logBusiness('USER_LOGIN', {
        userId: user.id,
        email: user.email,
        organizationId: user.organizationId,
      }, user.id);

      return {
        accessToken,
        user: new UserEntity(user as any),
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Login error: ${error.message}`, '', 'AuthService');
      throw new BadRequestException('Đăng nhập thất bại');
    }
  }

  async validateUser(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
          organization: true,
          status: true,
        },
      });

      if (!user || (user as any).status.name !== 'active') {
        return null;
      }

      return new UserEntity(user as any);
    } catch (error) {
      this.logger.error(`User validation error: ${error.message}`, '', 'AuthService');
      return null;
    }
  }

  async refreshToken(userId: string): Promise<AuthResponseDto> {
    try {
      const user = await this.validateUser(userId);
      if (!user) {
        throw new UnauthorizedException('Không tìm thấy người dùng hoặc tài khoản không hoạt động');
      }

      // Generate new token
      const payload = {
        sub: user.id,
        email: user.email,
        roles: (user as any).roles?.map((role: any) => role.name) || [],
        organizationId: user.organizationId,
      };

      const accessToken = await this.jwtService.signAsync(payload);

      return {
        accessToken,
        user,
      };
    } catch (error) {
      this.logger.error(`Token refresh error: ${error.message}`, '', 'AuthService');
      throw new UnauthorizedException('Làm mới token thất bại');
    }
  }

  /**
   * Aggregate permissions from multiple roles
   */
  private aggregatePermissions(roles: any[]): Record<string, any> {
    const aggregated: Record<string, any> = {};
    
    roles.forEach(role => {
      const permissions = typeof role.permissions === 'string' 
        ? JSON.parse(role.permissions) 
        : role.permissions;
        
      // Merge permissions
      Object.keys(permissions).forEach(resource => {
        if (!aggregated[resource]) {
          aggregated[resource] = {};
        }
        
        Object.keys(permissions[resource]).forEach(action => {
          // If any role grants permission, grant it
          if (permissions[resource][action]) {
            aggregated[resource][action] = true;
          }
        });
      });
    });
    
    return aggregated;
  }

  /**
   * Check if user has specific permission
   */
  hasPermission(userPermissions: Record<string, any>, resource: string, action: string): boolean {
    // Super admin has all permissions
    if (userPermissions['*'] && userPermissions['*']['*']) {
      return true;
    }
    
    // Check resource-specific permissions
    if (userPermissions[resource]) {
      // Check wildcard action for resource
      if (userPermissions[resource]['*']) {
        return true;
      }
      
      // Check specific action
      return Boolean(userPermissions[resource][action]);
    }
    
    return false;
  }
}