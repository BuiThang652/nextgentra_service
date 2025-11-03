# 📚 NextGentra LMS API Documentation

## 🌟 Tổng quan

NextGentra Service là hệ thống quản lý học tập (LMS) toàn diện được xây dựng bằng NestJS. API cung cấp đầy đủ các chức năng quản lý người dùng, khóa học, bài giảng, vai trò và tổ chức.

### 🔧 Thông tin kỹ thuật
- **Framework**: NestJS v10
- **Database**: PostgreSQL với Prisma ORM
- **Authentication**: JWT Bearer Token
- **API Version**: v1
- **Base URL**: `http://localhost:3000/api`
- **Documentation**: `http://localhost:3000/api/docs`

### 🔐 Xác thực
Hầu hết các endpoint yêu cầu JWT token trong header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔑 Authentication APIs

### 1. **POST** `/auth/login` 
Đăng nhập người dùng và nhận JWT token.

**📝 Mô tả**: Xác thực người dùng bằng email và mật khẩu, trả về access token để sử dụng cho các API khác.

**🔓 Public**: Không cần authentication

**📋 Request Body**:
```json
{
  "email": "admin@nextgentra.com",
  "password": "SecurePassword123!"
}
```

**✅ Response (200)**:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "admin@nextgentra.com",
    "fullName": "Admin User",
    "roles": ["admin"],
    "organization": {...}
  }
}
```

**❌ Error Responses**:
- `400`: Dữ liệu đầu vào không hợp lệ
- `401`: Email hoặc mật khẩu không đúng

---

### 2. **GET** `/auth/profile`
Lấy thông tin profile của người dùng hiện tại.

**📝 Mô tả**: Trả về thông tin chi tiết của người dùng đang đăng nhập.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "id": "uuid",
  "email": "user@nextgentra.com", 
  "fullName": "User Name",
  "displayName": "Display Name",
  "avatarUrl": "https://...",
  "roles": [...],
  "organization": {...}
}
```

---

### 3. **POST** `/auth/refresh`
Làm mới access token.

**📝 Mô tả**: Tạo access token mới từ token hiện tại còn hiệu lực.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "accessToken": "new-jwt-token",
  "user": {...}
}
```

---

## 👥 Users APIs

### 1. **POST** `/users`
Tạo người dùng mới.

**📝 Mô tả**: Tạo tài khoản người dùng mới với thông tin cơ bản và có thể gán vai trò ngay khi tạo.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "email": "newuser@example.com",
  "fullName": "New User",
  "password": "SecurePass123!",
  "username": "newuser",
  "phone": "+84123456789",
  "organizationId": "org-uuid",
  "roleIds": ["role-uuid-1", "role-uuid-2"]
}
```

**✅ Response (201)**:
```json
{
  "id": "user-uuid",
  "email": "newuser@example.com",
  "fullName": "New User",
  "username": "newuser",
  "status": {...},
  "organization": {...},
  "roles": [...]
}
```

---

### 2. **GET** `/users`
Lấy danh sách người dùng với tìm kiếm và phân trang.

**📝 Mô tả**: Truy xuất danh sách người dùng có hỗ trợ tìm kiếm, lọc theo nhiều tiêu chí và phân trang.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `search` (string): Tìm kiếm theo tên, email, username
- `statusId` (number): Lọc theo trạng thái người dùng
- `organizationId` (string): Lọc theo tổ chức
- `roleId` (string): Lọc theo vai trò
- `emailVerified` (boolean): Lọc theo trạng thái xác thực email
- `page` (number): Số trang (mặc định: 1)
- `limit` (number): Số item mỗi trang (mặc định: 10, tối đa: 100)
- `sortBy` (enum): Sắp xếp theo `createdAt|updatedAt|fullName|email|lastLogin`
- `sortOrder` (enum): Thứ tự `asc|desc`

**✅ Response (200)**:
```json
{
  "data": [
    {
      "id": "user-uuid",
      "email": "user@example.com",
      "fullName": "User Name",
      "status": {...},
      "organization": {...},
      "roles": [...]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalCount": 48,
    "limit": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

### 3. **GET** `/users/statistics`
Lấy thống kê về người dùng.

**📝 Mô tả**: Cung cấp thống kê tổng quan về người dùng trong hệ thống bao gồm số lượng, tỷ lệ xác thực và người dùng gần đây.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `organizationId` (string): Lọc thống kê theo tổ chức

**✅ Response (200)**:
```json
{
  "totalUsers": 156,
  "activeUsers": 143,
  "pendingUsers": 8,
  "suspendedUsers": 5,
  "verifiedEmails": 134,
  "twoFactorEnabled": 67,
  "verificationRate": 85.9,
  "securityRate": 43.0,
  "recentUsers": [
    {
      "id": "uuid",
      "fullName": "Recent User",
      "email": "recent@example.com",
      "createdAt": "2024-01-20T10:00:00Z",
      "status": {...}
    }
  ]
}
```

---

### 4. **GET** `/users/:id`
Lấy thông tin chi tiết người dùng theo ID.

**📝 Mô tả**: Truy xuất thông tin đầy đủ của một người dùng cụ thể bao gồm profile, vai trò và tổ chức.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**✅ Response (200)**:
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "fullName": "User Full Name",
  "displayName": "Display Name",
  "username": "username",
  "phone": "+84123456789",
  "avatarUrl": "https://...",
  "emailVerified": true,
  "phoneVerified": false,
  "twoFactorEnabled": false,
  "status": {...},
  "organization": {...},
  "roles": [...],
  "profile": {...},
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-20T10:00:00Z",
  "lastLogin": "2024-01-20T09:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy người dùng
- `400`: UUID không hợp lệ

---

### 5. **PATCH** `/users/:id`
Cập nhật thông tin người dùng.

**📝 Mô tả**: Cập nhật thông tin profile, trạng thái hoặc các chi tiết khác của tài khoản. Hỗ trợ cập nhật từng phần.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**📋 Request Body** (tất cả fields đều optional):
```json
{
  "fullName": "Updated Name",
  "displayName": "New Display Name",
  "phone": "+84987654321",
  "avatarUrl": "https://new-avatar.jpg",
  "username": "newusername"
}
```

**✅ Response (200)**:
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "fullName": "Updated Name",
  ...
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy người dùng
- `400`: Dữ liệu không hợp lệ
- `409`: Email hoặc username đã tồn tại

---

### 6. **DELETE** `/users/:id`
Vô hiệu hóa tài khoản người dùng.

**📝 Mô tả**: Soft delete - thay đổi trạng thái người dùng thành vô hiệu hóa. Dữ liệu được bảo toàn nhưng tài khoản không thể hoạt động.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**✅ Response (200)**:
```json
{
  "message": "User successfully deactivated"
}
```

---

### 7. **POST** `/users/:id/change-password`
Thay đổi mật khẩu người dùng.

**📝 Mô tả**: Cho phép người dùng thay đổi mật khẩu bằng cách cung cấp mật khẩu hiện tại và mật khẩu mới.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**📋 Request Body**:
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewSecurePassword456!",
  "confirmPassword": "NewSecurePassword456!"
}
```

**✅ Response (200)**:
```json
{
  "message": "Password successfully changed"
}
```

**❌ Error Responses**:
- `403`: Mật khẩu hiện tại không đúng
- `400`: Mật khẩu mới không hợp lệ

---

### 8. **POST** `/users/:id/roles`
Gán vai trò cho người dùng.

**📝 Mô tả**: Gán một hoặc nhiều vai trò cho người dùng. Có thể thêm vào vai trò hiện có hoặc thay thế tất cả vai trò.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**📋 Request Body**:
```json
{
  "roleIds": ["role-uuid-1", "role-uuid-2"],
  "replaceExisting": false
}
```

**✅ Response (200)**:
```json
{
  "id": "user-uuid",
  "roles": [
    {
      "id": "role-uuid-1",
      "name": "Teacher",
      "permissions": [...]
    }
  ]
}
```

---

### 9. **POST** `/users/:id/status`
Thay đổi trạng thái người dùng.

**📝 Mô tả**: Thay đổi trạng thái tài khoản người dùng (active, pending, suspended, v.v.) với lý do tùy chọn.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của người dùng

**📋 Request Body**:
```json
{
  "statusId": 2,
  "reason": "Account suspended due to policy violation"
}
```

**✅ Response (200)**:
```json
{
  "id": "user-uuid",
  "status": {
    "id": 2,
    "name": "SUSPENDED",
    "description": "Account is suspended"
  }
}
```

---

## 🎓 Courses APIs

### 1. **POST** `/courses`
Tạo khóa học mới.

**📝 Mô tả**: Tạo một khóa học mới trong hệ thống với các thông tin cơ bản và cấu hình.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "title": "Introduction to Web Development",
  "description": "Learn modern web development from scratch",
  "learningAreaId": "area-uuid",
  "difficultyLevel": "beginner",
  "estimatedDuration": 40,
  "maxStudents": 50,
  "isPublic": true,
  "tags": ["web", "javascript", "html", "css"]
}
```

**✅ Response (201)**:
```json
{
  "id": "course-uuid",
  "title": "Introduction to Web Development",
  "description": "Learn modern web development from scratch",
  "status": "draft",
  "createdBy": "instructor-uuid",
  "learningArea": {...},
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

### 2. **GET** `/courses`
Lấy danh sách khóa học với lọc và phân trang.

**📝 Mô tả**: Truy xuất danh sách khóa học với các tùy chọn tìm kiếm, lọc và sắp xếp.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `search` (string): Tìm kiếm theo tiêu đề hoặc mô tả
- `learningAreaId` (string): Lọc theo lĩnh vực học tập
- `difficultyLevel` (enum): Lọc theo độ khó
- `status` (enum): Lọc theo trạng thái khóa học
- `instructorId` (string): Lọc theo giảng viên
- `page` (number): Số trang
- `limit` (number): Số item mỗi trang
- `sortBy` (enum): Sắp xếp theo tiêu chí
- `sortOrder` (enum): Thứ tự sắp xếp

**✅ Response (200)**:
```json
{
  "data": [
    {
      "id": "course-uuid",
      "title": "Course Title",
      "description": "Course description",
      "status": "published",
      "difficultyLevel": "beginner",
      "estimatedDuration": 40,
      "enrolledCount": 25,
      "maxStudents": 50,
      "instructor": {...},
      "learningArea": {...}
    }
  ],
  "pagination": {...}
}
```

---

### 3. **GET** `/courses/statistics`
Lấy thống kê khóa học.

**📝 Mô tả**: Cung cấp thống kê tổng quan về các khóa học trong hệ thống.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "totalCourses": 125,
  "publishedCourses": 98,
  "draftCourses": 22,
  "archivedCourses": 5,
  "totalEnrollments": 1456,
  "averageRating": 4.2,
  "completionRate": 78.5,
  "popularCourses": [...]
}
```

---

### 4. **GET** `/courses/:id`
Lấy chi tiết khóa học theo ID.

**📝 Mô tả**: Truy xuất thông tin chi tiết của một khóa học cụ thể.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của khóa học

**🔍 Query Parameters**:
- `includeDetails` (boolean): Bao gồm thông tin chi tiết

**✅ Response (200)**:
```json
{
  "id": "course-uuid",
  "title": "Course Title",
  "description": "Detailed description",
  "status": "published",
  "difficultyLevel": "intermediate",
  "estimatedDuration": 60,
  "maxStudents": 100,
  "enrolledCount": 45,
  "rating": 4.5,
  "instructor": {...},
  "learningArea": {...},
  "modules": [...],
  "enrollments": [...],
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-20T10:00:00Z"
}
```

---

### 5. **PATCH** `/courses/:id`
Cập nhật thông tin khóa học.

**📝 Mô tả**: Cập nhật các thông tin của khóa học. Chỉ người tạo khóa học mới có thể chỉnh sửa.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của khóa học

**📋 Request Body**:
```json
{
  "title": "Updated Course Title",
  "description": "Updated description",
  "maxStudents": 75,
  "tags": ["updated", "tags"]
}
```

**✅ Response (200)**:
```json
{
  "id": "course-uuid",
  "title": "Updated Course Title",
  ...
}
```

---

### 6. **DELETE** `/courses/:id`
Xóa khóa học.

**📝 Mô tả**: Xóa một khóa học khỏi hệ thống. Chỉ có thể xóa nếu chưa có học viên đăng ký.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của khóa học

**✅ Response (204)**: No content

---

### 7. **POST** `/courses/:id/publish`
Xuất bản khóa học.

**📝 Mô tả**: Thay đổi trạng thái khóa học từ draft thành published để học viên có thể đăng ký.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "id": "course-uuid",
  "status": "published",
  "publishedAt": "2024-01-20T10:00:00Z"
}
```

---

### 8. **POST** `/courses/:id/archive`
Lưu trữ khóa học.

**📝 Mô tả**: Chuyển khóa học sang trạng thái archived - không cho phép đăng ký mới nhưng vẫn cho phép học viên hiện tại tiếp tục.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "id": "course-uuid",
  "status": "archived",
  "archivedAt": "2024-01-20T10:00:00Z"
}
```

---

### 9. **POST** `/courses/:id/enroll`
Đăng ký khóa học.

**📝 Mô tả**: Đăng ký một học viên vào khóa học.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "userId": "student-uuid",
  "enrollmentType": "standard",
  "paymentMethod": "free"
}
```

**✅ Response (201)**:
```json
{
  "id": "enrollment-uuid",
  "courseId": "course-uuid",
  "userId": "student-uuid",
  "enrolledAt": "2024-01-20T10:00:00Z",
  "status": "enrolled"
}
```

---

### 10. **GET** `/courses/:id/enrollments`
Lấy danh sách đăng ký của khóa học.

**📝 Mô tả**: Truy xuất danh sách tất cả học viên đã đăng ký khóa học.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "enrollments": [
    {
      "id": "enrollment-uuid",
      "user": {...},
      "enrolledAt": "2024-01-15T10:00:00Z",
      "status": "active",
      "progress": 65.5
    }
  ],
  "totalEnrollments": 45,
  "activeEnrollments": 42
}
```

---

### 11. **GET** `/courses/:id/sections`
Lấy danh sách chương của khóa học.

**📝 Mô tả**: Truy xuất tất cả các chương/module của khóa học.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "sections": [
    {
      "id": "section-uuid",
      "title": "Introduction",
      "description": "Getting started",
      "orderIndex": 1,
      "lessons": [...],
      "estimatedDuration": 120
    }
  ]
}
```

---

### 12. **POST** `/courses/:id/sections`
Thêm chương mới vào khóa học.

**📝 Mô tả**: Tạo một chương/module mới trong khóa học.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "title": "New Section",
  "description": "Section description",
  "orderIndex": 3
}
```

**✅ Response (201)**:
```json
{
  "id": "section-uuid",
  "title": "New Section",
  "courseId": "course-uuid",
  "orderIndex": 3,
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

## 📝 Lessons APIs

### 1. **POST** `/lessons`
Tạo bài giảng mới.

**📝 Mô tả**: Tạo một bài giảng mới trong hệ thống NextGentra LMS.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "title": "JavaScript Fundamentals",
  "description": "Learn the basics of JavaScript programming",
  "content": "Detailed lesson content...",
  "learningAreaId": "area-uuid",
  "difficultyLevel": "beginner",
  "durationMinutes": 45,
  "objectives": ["Understand variables", "Learn functions"],
  "tags": ["javascript", "programming", "basics"],
  "isPublic": true
}
```

**✅ Response (201)**:
```json
{
  "id": "lesson-uuid",
  "title": "JavaScript Fundamentals",
  "description": "Learn the basics of JavaScript programming",
  "status": "draft",
  "authorId": "user-uuid",
  "learningArea": {...},
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

### 2. **GET** `/lessons`
Lấy danh sách bài giảng với phân trang và tìm kiếm.

**📝 Mô tả**: Lấy danh sách bài giảng với phân trang, tìm kiếm và lọc.

**🔒 Authentication**: Optional (public lessons accessible)

**🔍 Query Parameters**:
- `page` (number): Số trang (bắt đầu từ 1)
- `limit` (number): Số bài giảng mỗi trang
- `search` (string): Tìm kiếm theo tiêu đề hoặc mô tả
- `learningAreaId` (string): Lọc theo ID lĩnh vực học tập
- `authorId` (string): Lọc theo ID tác giả
- `difficultyLevel` (enum): `beginner|intermediate|advanced|all_levels`
- `status` (enum): `draft|published|archived`
- `tag` (string): Lọc theo tag
- `sortBy` (enum): `title|createdAt|updatedAt|durationMinutes`
- `sortOrder` (enum): `asc|desc`

**✅ Response (200)**:
```json
{
  "data": [
    {
      "id": "lesson-uuid",
      "title": "JavaScript Fundamentals",
      "description": "Learn JavaScript basics",
      "difficultyLevel": "beginner",
      "durationMinutes": 45,
      "status": "published",
      "author": {...},
      "learningArea": {...},
      "tags": ["javascript", "programming"],
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

---

### 3. **GET** `/lessons/:id`
Lấy chi tiết bài giảng theo ID.

**📝 Mô tả**: Lấy thông tin chi tiết của một bài giảng theo ID.

**🔒 Authentication**: Optional (public lessons)

**📋 Parameters**:
- `id` (UUID): ID của bài giảng

**✅ Response (200)**:
```json
{
  "id": "lesson-uuid",
  "title": "JavaScript Fundamentals",
  "description": "Comprehensive guide to JavaScript",
  "content": "Full lesson content with examples...",
  "difficultyLevel": "beginner",
  "durationMinutes": 45,
  "status": "published",
  "objectives": [
    "Understand JavaScript syntax",
    "Learn about variables and data types",
    "Master function declarations"
  ],
  "tags": ["javascript", "programming", "web-development"],
  "isPublic": true,
  "author": {
    "id": "author-uuid",
    "fullName": "John Doe",
    "email": "john@example.com"
  },
  "learningArea": {
    "id": "area-uuid",
    "name": "Programming",
    "description": "Software programming courses"
  },
  "createdAt": "2024-01-20T10:00:00Z",
  "updatedAt": "2024-01-20T15:30:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy bài giảng
- `403`: Không có quyền truy cập bài giảng này

---

### 4. **PATCH** `/lessons/:id`
Chỉnh sửa bài giảng.

**📝 Mô tả**: Cập nhật thông tin của một bài giảng. Chỉ tác giả mới có thể chỉnh sửa.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của bài giảng cần chỉnh sửa

**📋 Request Body** (tất cả fields đều optional):
```json
{
  "title": "Updated JavaScript Fundamentals",
  "description": "Updated description",
  "content": "Updated lesson content...",
  "durationMinutes": 50,
  "objectives": ["Updated objective 1", "Updated objective 2"],
  "tags": ["javascript", "updated"],
  "isPublic": false
}
```

**✅ Response (200)**:
```json
{
  "id": "lesson-uuid",
  "title": "Updated JavaScript Fundamentals",
  "description": "Updated description",
  ...
  "updatedAt": "2024-01-20T16:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy bài giảng
- `403`: Bạn chỉ có thể chỉnh sửa bài giảng của chính mình
- `401`: Chưa đăng nhập hoặc token không hợp lệ

---

### 5. **DELETE** `/lessons/:id`
Xóa bài giảng.

**📝 Mô tả**: Xóa một bài giảng khỏi hệ thống. Chỉ tác giả mới có thể xóa.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của bài giảng cần xóa

**✅ Response (200)**:
```json
{
  "message": "Lesson template deleted successfully",
  "id": "lesson-uuid"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy bài giảng
- `403`: Bạn chỉ có thể xóa bài giảng của chính mình
- `400`: Không thể xóa bài giảng đang được sử dụng

---

### 6. **POST** `/lessons/clone`
Nhân bản bài giảng.

**📝 Mô tả**: Tạo bản sao của một bài giảng đã có. Bản sao sẽ thuộc về người thực hiện nhân bản.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "sourceId": "source-lesson-uuid",
  "title": "Cloned JavaScript Fundamentals",
  "description": "My version of JavaScript fundamentals",
  "modifyContent": true
}
```

**✅ Response (201)**:
```json
{
  "id": "new-lesson-uuid",
  "title": "Cloned JavaScript Fundamentals",
  "description": "My version of JavaScript fundamentals",
  "status": "draft",
  "authorId": "current-user-uuid",
  "sourceId": "source-lesson-uuid",
  "createdAt": "2024-01-20T10:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy bài giảng gốc
- `403`: Không có quyền nhân bản bài giảng này
- `401`: Chưa đăng nhập hoặc token không hợp lệ

---

## 👔 Roles APIs

### 1. **POST** `/roles`
Tạo vai trò mới.

**📝 Mô tả**: Tạo vai trò mới với các quyền hạn cụ thể cho tổ chức. Vai trò hệ thống chỉ có thể được tạo bởi super admin.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "name": "Content Creator",
  "description": "Can create and manage educational content",
  "organizationId": "org-uuid",
  "permissions": {
    "lessons": ["create", "read", "update", "delete"],
    "courses": ["create", "read", "update"],
    "users": ["read"]
  },
  "isSystemRole": false
}
```

**✅ Response (201)**:
```json
{
  "id": "role-uuid",
  "name": "Content Creator",
  "description": "Can create and manage educational content",
  "organizationId": "org-uuid",
  "permissions": {...},
  "isSystemRole": false,
  "createdAt": "2024-01-20T10:00:00Z"
}
```

**❌ Error Responses**:
- `400`: Dữ liệu đầu vào không hợp lệ
- `409`: Vai trò với tên này đã tồn tại trong tổ chức

---

### 2. **GET** `/roles`
Lấy danh sách vai trò với lọc và phân trang.

**📝 Mô tả**: Truy xuất danh sách vai trò có hỗ trợ lọc theo tổ chức, quyền hạn và các tiêu chí khác.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `search` (string): Tìm kiếm theo tên hoặc mô tả vai trò
- `organizationId` (string): Lọc theo tổ chức
- `roleGroupId` (string): Lọc theo nhóm vai trò
- `isSystemRole` (boolean): Lọc theo vai trò hệ thống
- `hasPermission` (string): Lọc theo quyền cụ thể (vd: "users.create")
- `includeUserCount` (boolean): Bao gồm số lượng người dùng
- `includeUsers` (boolean): Bao gồm danh sách người dùng
- `page` (number): Số trang (mặc định: 1)
- `limit` (number): Số item mỗi trang (mặc định: 10, tối đa: 100)
- `sortBy` (enum): Sắp xếp theo `name|createdAt|userCount`
- `sortOrder` (enum): Thứ tự `asc|desc`

**✅ Response (200)**:
```json
{
  "data": [
    {
      "id": "role-uuid",
      "name": "Content Creator",
      "description": "Can create and manage content",
      "organizationId": "org-uuid",
      "isSystemRole": false,
      "userCount": 15,
      "permissions": {...},
      "users": [...], // if includeUsers = true
      "createdAt": "2024-01-20T10:00:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalCount": 25,
    "limit": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

### 3. **GET** `/roles/statistics`
Lấy thống kê vai trò.

**📝 Mô tả**: Cung cấp thống kê tổng quan về vai trò bao gồm số lượng, sử dụng và vai trò phổ biến nhất.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `organizationId` (string): Lọc thống kê theo tổ chức

**✅ Response (200)**:
```json
{
  "totalRoles": 25,
  "systemRoles": 5,
  "organizationRoles": 20,
  "totalUsersWithRoles": 156,
  "averageRolesPerUser": 1.8,
  "mostPopularRoles": [
    {
      "id": "role-uuid",
      "name": "Student",
      "userCount": 120
    },
    {
      "id": "role-uuid-2", 
      "name": "Teacher",
      "userCount": 25
    }
  ],
  "permissionUsage": {
    "users.create": 5,
    "lessons.read": 23,
    "courses.manage": 8
  }
}
```

---

### 4. **GET** `/roles/permissions-template`
Lấy template quyền hạn.

**📝 Mô tả**: Trả về template của tất cả quyền hạn và tài nguyên có sẵn để tạo vai trò.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "users": [
    "create",
    "read", 
    "update",
    "delete",
    "manage_roles",
    "change_status"
  ],
  "courses": [
    "create",
    "read",
    "update", 
    "delete",
    "publish",
    "enroll_users"
  ],
  "lessons": [
    "create",
    "read",
    "update",
    "delete",
    "clone"
  ],
  "organizations": [
    "read",
    "update",
    "manage_settings"
  ],
  "roles": [
    "create",
    "read",
    "update",
    "delete",
    "assign"
  ]
}
```

---

### 5. **GET** `/roles/:id`
Lấy chi tiết vai trò theo ID.

**📝 Mô tả**: Truy xuất thông tin chi tiết về một vai trò cụ thể bao gồm quyền hạn và tùy chọn danh sách người dùng được gán.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): UUID của vai trò

**🔍 Query Parameters**:
- `includeUsers` (boolean): Bao gồm danh sách người dùng được gán

**✅ Response (200)**:
```json
{
  "id": "role-uuid",
  "name": "Content Creator",
  "description": "Can create and manage educational content",
  "organizationId": "org-uuid", 
  "isSystemRole": false,
  "permissions": {
    "lessons": ["create", "read", "update", "delete"],
    "courses": ["create", "read", "update"],
    "users": ["read"]
  },
  "users": [ // if includeUsers = true
    {
      "id": "user-uuid",
      "fullName": "John Doe",
      "email": "john@example.com",
      "assignedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "userCount": 15,
  "createdAt": "2024-01-20T10:00:00Z",
  "updatedAt": "2024-01-20T15:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy vai trò
- `400`: UUID không hợp lệ

---

### 6. **PATCH** `/roles/:id`
Cập nhật thông tin vai trò.

**📝 Mô tả**: Cập nhật tên, mô tả, quyền hạn hoặc thuộc tính khác của vai trò. Vai trò hệ thống không thể chỉnh sửa.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): UUID của vai trò

**📋 Request Body** (tất cả fields đều optional):
```json
{
  "name": "Updated Content Creator",
  "description": "Updated description",
  "permissions": {
    "lessons": ["create", "read", "update", "delete", "clone"],
    "courses": ["create", "read", "update", "publish"]
  }
}
```

**✅ Response (200)**:
```json
{
  "id": "role-uuid",
  "name": "Updated Content Creator",
  "description": "Updated description",
  "permissions": {...},
  "updatedAt": "2024-01-20T16:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy vai trò
- `400`: Dữ liệu không hợp lệ
- `409`: Tên vai trò đã tồn tại
- `403`: Không thể chỉnh sửa vai trò hệ thống

---

### 7. **DELETE** `/roles/:id`
Xóa vai trò.

**📝 Mô tả**: Xóa vai trò vĩnh viễn. Vai trò hệ thống không thể xóa. Vai trò phải không được gán cho bất kỳ người dùng nào.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): UUID của vai trò

**✅ Response (200)**:
```json
{
  "message": "Role successfully deleted"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy vai trò
- `400`: Vai trò đang được gán cho người dùng và không thể xóa
- `403`: Không thể xóa vai trò hệ thống

---

### 8. **POST** `/roles/:id/duplicate`
Nhân bản vai trò.

**📝 Mô tả**: Tạo bản sao của vai trò hiện có với tùy chọn chỉnh sửa quyền hạn và tên mới.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): UUID của vai trò nguồn

**📋 Request Body**:
```json
{
  "name": "Duplicated Content Creator",
  "description": "Copy of content creator role",
  "modifyPermissions": {
    "add": {
      "courses": ["delete"]
    },
    "remove": {
      "users": ["read"]
    }
  }
}
```

**✅ Response (201)**:
```json
{
  "id": "new-role-uuid",
  "name": "Duplicated Content Creator",
  "description": "Copy of content creator role",
  "permissions": {...}, // modified permissions
  "sourceRoleId": "source-role-uuid",
  "createdAt": "2024-01-20T10:00:00Z"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy vai trò nguồn
- `400`: Dữ liệu không hợp lệ
- `409`: Tên vai trò đã tồn tại

---

### 9. **POST** `/roles/:id/check-permission`
Kiểm tra quyền hạn của vai trò.

**📝 Mô tả**: Kiểm tra xem vai trò có quyền cụ thể cho tài nguyên và hành động hay không.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): UUID của vai trò

**📋 Request Body**:
```json
{
  "resource": "lessons",
  "action": "create"
}
```

**✅ Response (200)**:
```json
{
  "hasPermission": true,
  "resource": "lessons",
  "action": "create"
}
```

**❌ Error Responses**:
- `404`: Không tìm thấy vai trò
- `400`: Dữ liệu kiểm tra quyền không hợp lệ

---

### 10. **POST** `/roles/bulk-update-permissions`
Cập nhật quyền hạn hàng loạt.

**📝 Mô tả**: Cập nhật quyền hạn cho nhiều vai trò cùng lúc. Vai trò hệ thống bị loại trừ khỏi cập nhật hàng loạt.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "roleIds": ["role-uuid-1", "role-uuid-2"],
  "permissions": {
    "add": {
      "lessons": ["clone"],
      "courses": ["publish"]
    },
    "remove": {
      "users": ["delete"]
    }
  }
}
```

**✅ Response (200)**:
```json
[
  {
    "id": "role-uuid-1",
    "name": "Role 1",
    "permissions": {...}, // updated permissions
    "updatedAt": "2024-01-20T16:00:00Z"
  },
  {
    "id": "role-uuid-2", 
    "name": "Role 2",
    "permissions": {...}, // updated permissions
    "updatedAt": "2024-01-20T16:00:00Z"
  }
]
```

**❌ Error Responses**:
- `400`: ID vai trò hoặc dữ liệu quyền không hợp lệ
- `403`: Không thể chỉnh sửa quyền cho vai trò hệ thống

---

## 🏢 Organizations APIs

### 1. **POST** `/organizations`
Tạo tổ chức mới.

**📝 Mô tả**: Tạo một tổ chức mới trong hệ thống.

**🔒 Authentication**: Required

**📋 Request Body**:
```json
{
  "name": "NextGentra University",
  "description": "Leading educational institution",
  "type": "university",
  "email": "contact@nextgentra.edu",
  "phone": "+84123456789",
  "website": "https://nextgentra.edu",
  "address": "123 Education St, Ho Chi Minh City",
  "settings": {
    "allowPublicCourses": true,
    "maxUsersPerOrganization": 1000
  }
}
```

**✅ Response (201)**:
```json
{
  "id": "org-uuid",
  "name": "NextGentra University",
  "description": "Leading educational institution",
  "type": "university",
  "status": "active",
  "email": "contact@nextgentra.edu",
  "phone": "+84123456789",
  "website": "https://nextgentra.edu",
  "address": "123 Education St, Ho Chi Minh City",
  "settings": {...},
  "createdAt": "2024-01-20T10:00:00Z"
}
```

---

### 2. **GET** `/organizations`
Lấy danh sách tổ chức với lọc.

**📝 Mô tả**: Truy xuất danh sách tổ chức với các tùy chọn lọc.

**🔒 Authentication**: Required

**🔍 Query Parameters**:
- `search` (string): Tìm kiếm theo tên tổ chức
- `type` (string): Lọc theo loại tổ chức
- `status` (string): Lọc theo trạng thái
- `page` (number): Số trang
- `limit` (number): Số item mỗi trang

**✅ Response (200)**:
```json
{
  "data": [
    {
      "id": "org-uuid",
      "name": "NextGentra University",
      "description": "Leading educational institution",
      "type": "university",
      "status": "active",
      "userCount": 450,
      "courseCount": 125,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {...}
}
```

---

### 3. **GET** `/organizations/statistics`
Lấy thống kê tổ chức.

**📝 Mô tả**: Cung cấp thống kê tổng quan về các tổ chức trong hệ thống.

**🔒 Authentication**: Required

**✅ Response (200)**:
```json
{
  "totalOrganizations": 25,
  "activeOrganizations": 23,
  "pendingOrganizations": 2,
  "totalUsers": 2456,
  "totalCourses": 789,
  "organizationTypes": {
    "university": 12,
    "school": 8,
    "company": 5
  },
  "averageUsersPerOrg": 98.2,
  "averageCoursesPerOrg": 31.6
}
```

---

### 4. **GET** `/organizations/:id`
Lấy chi tiết tổ chức theo ID.

**📝 Mô tả**: Truy xuất thông tin chi tiết của một tổ chức cụ thể.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của tổ chức

**✅ Response (200)**:
```json
{
  "id": "org-uuid",
  "name": "NextGentra University",
  "description": "Leading educational institution",
  "type": "university",
  "status": "active",
  "email": "contact@nextgentra.edu",
  "phone": "+84123456789",
  "website": "https://nextgentra.edu",
  "address": "123 Education St, Ho Chi Minh City",
  "settings": {
    "allowPublicCourses": true,
    "maxUsersPerOrganization": 1000,
    "enableCertificates": true
  },
  "statistics": {
    "userCount": 450,
    "courseCount": 125,
    "activeEnrollments": 1250
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-20T10:00:00Z"
}
```

---

### 5. **PATCH** `/organizations/:id`
Cập nhật thông tin tổ chức.

**📝 Mô tả**: Cập nhật thông tin của tổ chức.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của tổ chức

**📋 Request Body**:
```json
{
  "name": "Updated NextGentra University",
  "description": "Updated description",
  "website": "https://new-website.edu",
  "settings": {
    "maxUsersPerOrganization": 1500
  }
}
```

**✅ Response (200)**:
```json
{
  "id": "org-uuid",
  "name": "Updated NextGentra University",
  "description": "Updated description",
  ...
  "updatedAt": "2024-01-20T16:00:00Z"
}
```

---

### 6. **DELETE** `/organizations/:id`
Xóa tổ chức.

**📝 Mô tả**: Xóa một tổ chức khỏi hệ thống.

**🔒 Authentication**: Required

**📋 Parameters**:
- `id` (UUID): ID của tổ chức

**✅ Response (204)**: No content

---

## 🏥 Health APIs

### 1. **GET** `/health`
Kiểm tra tình trạng hệ thống.

**📝 Mô tả**: Trả về tình trạng sức khỏe hiện tại của NextGentra Service API.

**🔓 Public**: Không cần authentication

**✅ Response (200)**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:30:00.000Z",
  "service": "NextGentra Service",
  "version": "1.0.0",
  "uptime": 123.456,
  "database": {
    "status": "connected",
    "responseTime": 5.2,
    "timestamp": "2024-01-20T10:30:00.000Z"
  }
}
```

**❌ Error Response (500)**:
```json
{
  "status": "error",
  "timestamp": "2024-01-20T10:30:00.000Z",
  "service": "NextGentra Service",
  "version": "1.0.0",
  "uptime": 123.456,
  "error": "Database connection failed"
}
```

---

### 2. **GET** `/health/database`
Kiểm tra kết nối database.

**📝 Mô tả**: Trả về trạng thái kết nối database.

**🔓 Public**: Không cần authentication

**✅ Response (200)**:
```json
{
  "status": "connected",
  "responseTime": 5.2,
  "timestamp": "2024-01-20T10:30:00.000Z"
}
```

**❌ Error Response (500)**:
```json
{
  "status": "disconnected",
  "responseTime": 5000,
  "timestamp": "2024-01-20T10:30:00.000Z",
  "error": "Connection timeout"
}
```

---

## 📊 Response Format Standards

### Thành công (Success)
Tất cả response thành công đều tuân theo format chuẩn:

```json
{
  "data": {...}, // hoặc [...] cho danh sách
  "pagination": {...}, // chỉ có trong response có phân trang
  "meta": {...} // thông tin bổ sung nếu cần
}
```

### Lỗi (Error)
Tất cả response lỗi đều tuân theo format chuẩn:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [...], // chi tiết lỗi validation nếu có
  "timestamp": "2024-01-20T10:30:00.000Z",
  "path": "/api/users"
}
```

### Phân trang (Pagination)
Tất cả endpoint có phân trang đều trả về thông tin pagination:

```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalCount": 48,
    "limit": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## 🔒 Security & Best Practices

### Authentication Headers
```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

### Rate Limiting
- **Default**: 100 requests/minute per IP
- **Authenticated**: 1000 requests/minute per user
- **Headers returned**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

### Error Handling
- Sử dụng HTTP status codes chuẩn
- Trả về thông tin lỗi chi tiết trong development
- Ẩn thông tin nhạy cảm trong production
- Logging tất cả errors với unique request ID

### Data Validation
- Tất cả input đều được validate
- Sử dụng class-validator decorators
- Hỗ trợ internationalization cho error messages
- Sanitize input để tránh XSS và injection attacks

---

## 📝 Changelog & Version History

### Version 1.0.0 (Current)
- ✅ Complete authentication system with JWT
- ✅ Full CRUD operations for all entities
- ✅ Comprehensive role-based access control
- ✅ Advanced search and filtering
- ✅ Pagination support
- ✅ Statistical endpoints
- ✅ Health check endpoints
- ✅ Professional logging and error handling

### Upcoming Features
- 🔄 File upload and management
- 🔄 Real-time notifications
- 🔄 Advanced analytics and reporting
- 🔄 Email integration
- 🔄 Mobile app support
- 🔄 Multi-language support

---

## 🤝 Support & Contact

**Development Team**: NextGentra Developers  
**Documentation**: Auto-generated Swagger UI available at `/api/docs`  
**Environment**: Development server running on `http://localhost:3000`  
**Last Updated**: January 2024

---

*This documentation is auto-generated from the NestJS application and kept in sync with the actual API implementation.*