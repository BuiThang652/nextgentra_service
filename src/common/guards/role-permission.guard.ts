import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { SuperAdminUtil, UserContext } from '../utils/super-admin.util';

/**
 * Guard to check role-based permissions
 * Works with organization context and role hierarchy
 */
@Injectable()
export class RolePermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>('permissions', [
      context.getHandler(),
      context.getClass(),
    ]);

    const minimumRoleLevel = this.reflector.getAllAndOverride<number>('minimumRoleLevel', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions && !minimumRoleLevel) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: UserContext = request.user;

    if (!user) {
      throw new ForbiddenException('Người dùng chưa được xác thực');
    }

    // Check minimum role level if specified
    if (minimumRoleLevel) {
      const userRoleLevel = SuperAdminUtil.getRoleLevel(user);
      if (userRoleLevel < minimumRoleLevel) {
        throw new ForbiddenException('Không có đủ quyền hạn để thực hiện hành động này');
      }
    }

    // Super Admin has all permissions
    if (SuperAdminUtil.isSuperAdmin(user)) {
      return true;
    }

    // Check if user has required permissions
    if (requiredPermissions) {
      const hasPermission = requiredPermissions.some(permission => {
        const [resource, action] = permission.split('.');
        return this.hasPermission(user.permissions, resource, action);
      });

      if (!hasPermission) {
        throw new ForbiddenException('Không có quyền thực hiện hành động này');
      }
    }

    return true;
  }

  private hasPermission(userPermissions: Record<string, any>, resource: string, action: string): boolean {
    // Super admin check (should be handled above, but double-check)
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