/**
 * Super Admin utilities for cross-organization access and role hierarchy management
 * Based on the database role structure and permission system
 */

export interface UserContext {
  id: string;
  organizationId: string;
  roles: Array<{
    id: string;
    name: string;
    permissions: Record<string, any>;
    isSystemRole: boolean;
  }>;
  permissions: Record<string, any>;
  isSuperAdmin: boolean;
  isOrgAdmin: boolean;
}

export class SuperAdminUtil {
  /**
   * Role hierarchy levels based on database structure
   */
  static readonly ROLE_LEVELS = {
    STUDENT: 10,
    TEACHER: 25,
    ORG_ADMIN: 50,
    SUPER_ADMIN: 100
  } as const;

  /**
   * System role names from database
   */
  static readonly SYSTEM_ROLES = {
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Admin',
    TEACHER: 'Teacher',
    STUDENT: 'Student'
  } as const;

  /**
   * System role IDs from database
   */
  static readonly SYSTEM_ROLE_IDS = {
    SUPER_ADMIN: '10000000-0000-0000-0000-000000000001',
    ADMIN: '10000000-0000-0000-0000-000000000002',
    TEACHER: '10000000-0000-0000-0000-000000000003',
    STUDENT: '10000000-0000-0000-0000-000000000004'
  } as const;

  /**
   * Check if user is Super Admin
   */
  static isSuperAdmin(user: UserContext): boolean {
    return user.isSuperAdmin || 
           (user.roles && user.roles.some(role => 
             role.id === this.SYSTEM_ROLE_IDS.SUPER_ADMIN || 
             role.name === this.SYSTEM_ROLES.SUPER_ADMIN
           )) || false;
  }

  /**
   * Check if user is Organization Admin
   */
  static isOrgAdmin(user: UserContext): boolean {
    return user.isOrgAdmin || 
           (user.roles && user.roles.some(role => 
             role.id === this.SYSTEM_ROLE_IDS.ADMIN || 
             role.name === this.SYSTEM_ROLES.ADMIN
           )) || false;
  }

  /**
   * Get user's highest role level
   */
  static getRoleLevel(user: UserContext): number {
    if (this.isSuperAdmin(user)) {
      return this.ROLE_LEVELS.SUPER_ADMIN;
    }
    
    if (this.isOrgAdmin(user)) {
      return this.ROLE_LEVELS.ORG_ADMIN;
    }

    // Check for teacher role
    const hasTeacherRole = user.roles && user.roles.some(role => 
      role.id === this.SYSTEM_ROLE_IDS.TEACHER || 
      role.name === this.SYSTEM_ROLES.TEACHER
    );
    
    if (hasTeacherRole) {
      return this.ROLE_LEVELS.TEACHER;
    }

    // Default to student level
    return this.ROLE_LEVELS.STUDENT;
  }

  /**
   * Check if user can access cross-organization resources
   */
  static canAccessCrossOrg(user: UserContext, allowCrossOrg: boolean = false): boolean {
    // Only Super Admin can access cross-organization when explicitly allowed
    return this.isSuperAdmin(user) && allowCrossOrg;
  }

  /**
   * Check if user can access a specific resource from an organization
   */
  static canAccessResource(
    user: UserContext, 
    resourceOrgId: string, 
    allowCrossOrg: boolean = false
  ): boolean {
    // Super Admin with cross-org access can access any organization
    if (this.isSuperAdmin(user) && allowCrossOrg) {
      return true;
    }

    // Regular users (including org admins) can only access their organization
    return user.organizationId === resourceOrgId;
  }

  /**
   * Get organization filter for database queries
   */
  static getOrgFilter(user: UserContext, allowCrossOrg: boolean = false): string | null {
    // Super Admin with cross-org access sees all organizations
    if (this.isSuperAdmin(user) && allowCrossOrg) {
      return null; // No filter - see all
    }

    // All other users see only their organization
    return user.organizationId;
  }

  /**
   * Check if user can manage another user
   */
  static canManageUser(manager: UserContext, targetUser: UserContext): boolean {
    const managerLevel = this.getRoleLevel(manager);
    const targetLevel = this.getRoleLevel(targetUser);

    // Super Admin can manage anyone
    if (this.isSuperAdmin(manager)) {
      return true;
    }

    // Users can only manage users in their organization
    if (manager.organizationId !== targetUser.organizationId) {
      return false;
    }

    // Higher role level can manage lower role level
    return managerLevel > targetLevel;
  }

  /**
   * Check if user can assign specific role to another user
   */
  static canAssignRole(
    manager: UserContext, 
    targetUser: UserContext, 
    roleToAssign: { id: string; name: string; isSystemRole: boolean }
  ): boolean {
    // Super Admin can assign any role
    if (this.isSuperAdmin(manager)) {
      return true;
    }

    // Users can only manage users in their organization
    if (manager.organizationId !== targetUser.organizationId) {
      return false;
    }

    // Org Admin can assign roles except Super Admin
    if (this.isOrgAdmin(manager)) {
      return roleToAssign.id !== this.SYSTEM_ROLE_IDS.SUPER_ADMIN;
    }

    // Regular users cannot assign roles
    return false;
  }

  /**
   * Get list of organizations user can access
   */
  static getAccessibleOrganizations(
    user: UserContext, 
    allOrganizations: Array<{ id: string; name: string }>,
    allowCrossOrg: boolean = false
  ): Array<{ id: string; name: string }> {
    // Super Admin with cross-org access can see all organizations
    if (this.isSuperAdmin(user) && allowCrossOrg) {
      return allOrganizations;
    }

    // Regular users see only their organization
    return allOrganizations.filter(org => org.id === user.organizationId);
  }

  /**
   * Check if user has specific permission
   */
  static hasPermission(user: UserContext, resource: string, action: string): boolean {
    // Super Admin has all permissions
    if (this.isSuperAdmin(user)) {
      return true;
    }

    // Check aggregated permissions
    const userPermissions = user.permissions;
    
    // Check wildcard permissions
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

  /**
   * Build Prisma where clause for organization filtering
   */
  static buildOrgWhereClause(user: UserContext, allowCrossOrg: boolean = false): any {
    const orgFilter = this.getOrgFilter(user, allowCrossOrg);
    
    if (orgFilter === null) {
      return {}; // No filter - return all organizations
    }
    
    return {
      organizationId: orgFilter
    };
  }

  /**
   * Validate if user can perform action in organization context
   */
  static validateOrgAccess(
    user: UserContext, 
    targetOrgId: string, 
    allowCrossOrg: boolean = false
  ): void {
    if (!this.canAccessResource(user, targetOrgId, allowCrossOrg)) {
      throw new Error('Không có quyền truy cập tài nguyên từ tổ chức khác');
    }
  }

  /**
   * Get user's role names for display
   */
  static getUserRoleNames(user: UserContext): string[] {
    return user.roles ? user.roles.map(role => role.name) : [];
  }

  /**
   * Check if user has system role
   */
  static hasSystemRole(user: UserContext, systemRoleName: string): boolean {
    return user.roles ? user.roles.some(role => 
      role.name === systemRoleName || role.id === systemRoleName
    ) : false;
  }

  /**
   * Filter organization IDs based on user access level
   */
  static filterOrganizationAccess(user: UserContext, organizationIds: string[]): string[] {
    if (this.isSuperAdmin(user)) {
      return organizationIds; // Super Admin can access all
    }
    
    // Regular users can only access their organization
    return organizationIds.filter(orgId => orgId === user.organizationId);
  }

  /**
   * Get user's organization-specific permissions
   */
  static getOrgPermissions(user: UserContext): Record<string, any> {
    // Filter out cross-organization permissions for non-super admins
    if (this.isSuperAdmin(user)) {
      return user.permissions;
    }

    // For regular users, return only organization-scoped permissions
    const orgPermissions = { ...user.permissions };
    
    // Remove any global permissions if not super admin
    delete orgPermissions['*'];
    
    return orgPermissions;
  }
}

/**
 * Type guard to check if user context is valid
 */
export function isValidUserContext(user: any): user is UserContext {
  return user && 
         typeof user.id === 'string' &&
         typeof user.organizationId === 'string' &&
         Array.isArray(user.roles) &&
         typeof user.permissions === 'object' &&
         typeof user.isSuperAdmin === 'boolean' &&
         typeof user.isOrgAdmin === 'boolean';
}