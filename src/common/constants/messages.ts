/**
 * Vietnamese error messages constants
 * Các thông báo lỗi tiếng Việt
 */

export const ERROR_MESSAGES = {
  // Authentication errors
  INVALID_CREDENTIALS: 'Thông tin đăng nhập không hợp lệ',
  ACCOUNT_INACTIVE: 'Tài khoản chưa được kích hoạt',
  ACCOUNT_DISABLED: 'Tài khoản đã bị vô hiệu hóa',
  TOKEN_REQUIRED: 'Token truy cập là bắt buộc',
  TOKEN_INVALID: 'Token truy cập không hợp lệ',
  TOKEN_EXPIRED: 'Token đã hết hạn',
  UNAUTHORIZED: 'Chưa được xác thực',
  FORBIDDEN: 'Không có quyền truy cập',
  USER_NOT_FOUND: 'Không tìm thấy người dùng',
  
  // Validation errors
  VALIDATION_FAILED: 'Lỗi xác thực dữ liệu',
  REQUIRED_FIELD: 'Trường này là bắt buộc',
  INVALID_EMAIL: 'Địa chỉ email không hợp lệ',
  INVALID_USERNAME: 'Tên đăng nhập không hợp lệ',
  PASSWORD_TOO_SHORT: 'Mật khẩu phải có ít nhất {min} ký tự',
  PASSWORD_TOO_WEAK: 'Mật khẩu quá yếu',
  
  // Database errors
  RECORD_NOT_FOUND: 'Không tìm thấy bản ghi',
  RECORD_ALREADY_EXISTS: 'Bản ghi đã tồn tại',
  FOREIGN_KEY_VIOLATION: 'Vi phạm ràng buộc khóa ngoại',
  UNIQUE_VIOLATION: 'Vi phạm ràng buộc duy nhất',
  DATABASE_ERROR: 'Lỗi cơ sở dữ liệu',
  
  // Server errors
  INTERNAL_SERVER_ERROR: 'Lỗi máy chủ nội bộ',
  SERVICE_UNAVAILABLE: 'Dịch vụ không khả dụng',
  TIMEOUT: 'Hết thời gian chờ',
  
  // Business logic errors
  OPERATION_FAILED: 'Thao tác thất bại',
  INSUFFICIENT_PERMISSION: 'Không đủ quyền thực hiện thao tác này',
  RESOURCE_LOCKED: 'Tài nguyên đang bị khóa',
  QUOTA_EXCEEDED: 'Đã vượt quá hạn mức cho phép',
  
  // File upload errors
  FILE_TOO_LARGE: 'Tệp quá lớn',
  INVALID_FILE_TYPE: 'Loại tệp không hợp lệ',
  UPLOAD_FAILED: 'Tải lên thất bại',
  
  // Network errors
  CONNECTION_FAILED: 'Kết nối thất bại',
  REQUEST_TIMEOUT: 'Hết thời gian chờ yêu cầu',
  BAD_REQUEST: 'Yêu cầu không hợp lệ',
} as const;

export const SUCCESS_MESSAGES = {
  // Authentication
  LOGIN_SUCCESS: 'Đăng nhập thành công',
  LOGOUT_SUCCESS: 'Đăng xuất thành công',
  TOKEN_REFRESHED: 'Làm mới token thành công',
  
  // CRUD operations
  CREATED_SUCCESS: 'Tạo mới thành công',
  UPDATED_SUCCESS: 'Cập nhật thành công',
  DELETED_SUCCESS: 'Xóa thành công',
  RETRIEVED_SUCCESS: 'Lấy dữ liệu thành công',
  
  // User operations
  PROFILE_UPDATED: 'Cập nhật thông tin cá nhân thành công',
  PASSWORD_CHANGED: 'Đổi mật khẩu thành công',
  EMAIL_VERIFIED: 'Xác thực email thành công',
  
  // File operations
  UPLOAD_SUCCESS: 'Tải lên thành công',
  DOWNLOAD_SUCCESS: 'Tải xuống thành công',
  
  // General
  OPERATION_SUCCESS: 'Thao tác thành công',
  CHANGES_SAVED: 'Đã lưu thay đổi',
} as const;