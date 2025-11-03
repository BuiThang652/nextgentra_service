import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to set required permissions for routes
 * @param permissions Array of permission strings in format 'resource.action'
 * 
 * Example usage:
 * @RequirePermissions(['users.read', 'organizations.admin'])
 * @Get()
 * getUsers() { ... }
 */
export const RequirePermissions = (permissions: string[]) => SetMetadata('permissions', permissions);

/**
 * Decorator to require Organization Admin permissions or higher
 */
export const RequireOrgAdmin = () => RequirePermissions(['organizations.admin']);

/**
 * Decorator to require Super Admin permissions
 */
export const RequireSuperAdmin = () => RequirePermissions(['system.admin']);

/**
 * Decorator to allow cross-organization access (Super Admin only)
 * When this decorator is present, Super Admin can access resources from any organization
 * Regular users are still restricted to their organization
 */
export const AllowCrossOrg = () => SetMetadata('allowCrossOrg', true);

/**
 * Decorator to bypass organization guard completely (Super Admin operations)
 * Use carefully - only for system-wide operations
 */
export const BypassOrgFilter = () => SetMetadata('bypassOrgFilter', true);

/**
 * Decorator to set minimum role level required
 * @param level Minimum role level (10: Student, 25: Teacher, 50: Org Admin, 100: Super Admin)
 */
export const RequireRoleLevel = (level: number) => SetMetadata('minimumRoleLevel', level);