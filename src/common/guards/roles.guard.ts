import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AppLoggerService } from '../logger/logger.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private logger: AppLoggerService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      this.logger.logSecurity('authorization_failed', {
        reason: 'no_user_in_request',
        path: request.path,
        ip: request.ip,
      });
      throw new ForbiddenException('User information not found');
    }

    const userRoles = user.userRoles?.map((userRole: any) => userRole.role.name) || [];
    
    const hasRole = requiredRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      this.logger.logSecurity('authorization_failed', {
        reason: 'insufficient_roles',
        userId: user.id,
        userRoles,
        requiredRoles,
        path: request.path,
        ip: request.ip,
      });
      throw new ForbiddenException('Insufficient permissions');
    }

    this.logger.logSecurity('authorization_success', {
      userId: user.id,
      userRoles,
      requiredRoles,
      path: request.path,
    });

    return true;
  }
}