import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AppLoggerService } from '../logger/logger.service';
import { PrismaService } from '../../prisma/prisma.service';
import { UserContext } from '../utils/super-admin.util';

export const IS_PUBLIC_KEY = 'isPublic';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
    private logger: AppLoggerService,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      this.logger.logSecurity('authentication_failed', {
        reason: 'no_token',
        ip: request.ip,
        userAgent: request.get('user-agent'),
        path: request.path,
      });
      throw new UnauthorizedException('Token truy cập là bắt buộc');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      
      // Verify user exists and is active
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          email: true,
          statusId: true,
          status: {
            select: {
              name: true,
            },
          },
          userRoles: {
            include: {
              role: {
                select: {
                  id: true,
                  name: true,
                  permissions: true,
                  isSystemRole: true,
                },
              },
            },
          },
        },
      });

      if (!user) {
        this.logger.logSecurity('authentication_failed', {
          reason: 'user_not_found',
          userId: payload.sub,
          ip: request.ip,
        });
        throw new UnauthorizedException('Không tìm thấy người dùng');
      }

      // Check if user is active (assuming status name 'active' or statusId 1)
      if (user.statusId !== 1) {
        this.logger.logSecurity('authentication_failed', {
          reason: 'user_inactive',
          userId: user.id,
          statusId: user.statusId,
          ip: request.ip,
        });
        throw new UnauthorizedException('Tài khoản người dùng đã bị vô hiệu hóa');
      }

      // Attach user to request with proper UserContext structure
      const userContext = {
        id: user.id,
        organizationId: payload.organizationId,
        roles: user.userRoles ? user.userRoles.map(ur => ({
          id: ur.role.id,
          name: ur.role.name,
          permissions: ur.role.permissions || {},
          isSystemRole: ur.role.isSystemRole || false,
        })) : [],
        permissions: payload.permissions || {},
        isSuperAdmin: payload.isSuperAdmin || false,
        isOrgAdmin: payload.isOrgAdmin || false,
      };

      (request as any).user = userContext;

      this.logger.logSecurity('authentication_success', {
        userId: user.id,
        email: user.email,
        ip: request.ip,
        path: request.path,
      });

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.logSecurity('authentication_failed', {
        reason: 'invalid_token',
        error: error.message,
        ip: request.ip,
        path: request.path,
      });

      throw new UnauthorizedException('Token truy cập không hợp lệ');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return undefined;
    }

    const [type, token] = authHeader.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}