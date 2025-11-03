import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { SuperAdminUtil, UserContext } from '../utils/super-admin.util';

/**
 * Guard to enforce organization-based access control
 * - Super Admin: Can access all organizations when allowCrossOrg is true
 * - Org Admin: Can access their organization
 * - Regular users: Can only access resources from their organization
 */
@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: UserContext = request.user;

    if (!user) {
      throw new ForbiddenException('Người dùng chưa được xác thực');
    }

    // Check if cross-organization access is allowed for this endpoint
    const allowCrossOrg = this.reflector.getAllAndOverride<boolean>('allowCrossOrg', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Check legacy metadata as well
    const allowCrossOrgLegacy = this.reflector.getAllAndOverride<boolean>('allowCrossOrganization', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Check if organization filter should be bypassed completely
    const bypassOrgFilter = this.reflector.getAllAndOverride<boolean>('bypassOrgFilter', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Super Admin with bypass can access everything
    if (SuperAdminUtil.isSuperAdmin(user) && bypassOrgFilter) {
      return true;
    }

    // Extract organization ID from request
    const resourceOrgId = this.extractOrganizationId(request);

    // If no organization context is required, allow access
    if (!resourceOrgId) {
      return true;
    }

    // Allow cross-org access if endpoint permits and user has permissions
    const crossOrgAllowed = allowCrossOrg || allowCrossOrgLegacy;
    
    // Check if user can access the resource
    if (!SuperAdminUtil.canAccessResource(user, resourceOrgId, crossOrgAllowed)) {
      throw new ForbiddenException(
        'Không có quyền truy cập tài nguyên từ tổ chức khác'
      );
    }

    return true;
  }

  /**
   * Extract organization ID from request
   * Looks in params, query, and body
   */
  private extractOrganizationId(request: any): string | null {
    // Check URL parameters
    if (request.params?.organizationId) {
      return request.params.organizationId;
    }

    // Check query parameters
    if (request.query?.organizationId) {
      return request.query.organizationId;
    }

    // Check request body
    if (request.body?.organizationId) {
      return request.body.organizationId;
    }

    return null;
  }
}