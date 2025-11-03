/**
 * Common interfaces and types for NextGentra LMS
 */

// Pagination interfaces
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

// Search interfaces
export interface SearchQuery extends PaginationQuery {
  search?: string;
  organizationId?: string;
}

// API Response interfaces
export interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data?: T;
  timestamp: string;
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
  method: string;
}

// Entity base interface
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Status types
export type Status = 'active' | 'inactive' | 'pending' | 'suspended' | 'deleted';
export type CourseStatus = 'draft' | 'published' | 'archived';
export type EnrollmentStatus = 'enrolled' | 'completed' | 'dropped' | 'pending';

// Permission types
export interface Permission {
  resource: string;
  action: string;
  conditions?: Record<string, any>;
}

// File upload types
export interface FileUpload {
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  path: string;
}

// Audit log types
export interface AuditLog {
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  changes?: Record<string, any>;
  timestamp: Date;
  userAgent?: string;
  ipAddress?: string;
}