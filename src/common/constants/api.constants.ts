/**
 * API Constants for NextGentra LMS
 * Centralized configuration for API paths, versions, and common values
 */

// API Versioning
export const API_VERSION = '1';
export const API_PREFIX = 'api';

// Pagination Defaults
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;
export const DEFAULT_PAGE = 1;

// Sort Options
export const DEFAULT_SORT_ORDER = 'desc';
export const DEFAULT_SORT_FIELD = 'createdAt';

// Common Status Values
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  SUSPENDED: 'suspended',
  DELETED: 'deleted',
} as const;

// Course Status
export const COURSE_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

// User Roles (System Default)
export const SYSTEM_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  INSTRUCTOR: 'instructor',
  STUDENT: 'student',
} as const;

// JWT Configuration
export const JWT_CONFIG = {
  DEFAULT_EXPIRES_IN: '24h',
  REFRESH_EXPIRES_IN: '7d',
} as const;

// File Upload Limits
export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'video/mp4',
    'video/webm',
  ],
} as const;

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400, // 24 hours
} as const;

// Error Codes
export const ERROR_CODES = {
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

// Database Constraints
export const DB_CONSTRAINTS = {
  USER: {
    EMAIL_MAX_LENGTH: 255,
    USERNAME_MAX_LENGTH: 50,
    PASSWORD_MIN_LENGTH: 8,
    FULL_NAME_MAX_LENGTH: 100,
  },
  COURSE: {
    TITLE_MAX_LENGTH: 255,
    DESCRIPTION_MAX_LENGTH: 2000,
    CODE_MAX_LENGTH: 20,
  },
  LESSON: {
    TITLE_MAX_LENGTH: 255,
    CONTENT_MAX_LENGTH: 10000,
  },
} as const;