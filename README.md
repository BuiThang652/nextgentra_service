# 🎓 NextGentra Service - Learning Management System Backend

**NextGentra Service** là backend API cho hệ thống quản lý học tập (LMS) NextGentra, được phát triển bằng **NestJS**, **Prisma**, và **PostgreSQL**. Hệ thống cung cấp đầy đủ các chức năng CRUD cho quản lý bài giảng và các tính năng LMS hiện đại.

## ✨ Tính năng chính

### 🎯 Chức năng CRUD Bài giảng đầy đủ
- ➕ **Tạo bài giảng mới** - Tạo bài giảng với metadata đầy đủ
- ✏️ **Chỉnh sửa bài giảng** - Cập nhật thông tin bài giảng  
- 🗑️ **Xóa bài giảng** - Xóa bài giảng với validation
- 📋 **Nhân bản bài giảng** - Sao chép bài giảng nhanh chóng
- 🔍 **Tìm kiếm & Lọc** - Tìm kiếm theo nhiều tiêu chí
- 📄 **Phân trang** - Hiển thị danh sách với pagination

### 🏗️ Kiến trúc Enterprise
- **NestJS Framework** - Kiến trúc modular và scalable
- **TypeScript** - Type safety và IntelliSense
- **Prisma ORM** - Database operations type-safe
- **PostgreSQL** - Database quan hệ mạnh mẽ
- **JWT Authentication** - Bảo mật API endpoints
- **Swagger Documentation** - API documentation tự động
- **Docker Support** - Containerization sẵn sàng

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống
- **Node.js** >= 18.x
- **PostgreSQL** >= 13.x
- **Redis** >= 6.x (optional, for caching)
- **Docker & Docker Compose** (optional)

### 📦 Cài đặt Dependencies

```bash
# Clone repository (nếu cần)
git clone <repository-url>
cd nextgentra_service

# Cài đặt dependencies
npm install

# Cài đặt Prisma CLI globally (nếu chưa có)
npm install -g prisma
```

### ⚙️ Cấu hình Environment

Tạo file `.env` từ template:

```bash
# Copy file template
cp .env.example .env
```

Chỉnh sửa file `.env` với thông tin của bạn:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/nextgentra_db"

# JWT Configuration  
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_SECRET="your-refresh-token-secret-key-minimum-32-characters"
JWT_REFRESH_EXPIRES_IN="30d"

# Server Configuration
PORT=3000
NODE_ENV="development"
API_PREFIX="api"

# CORS Configuration
CORS_ORIGIN="http://localhost:3000,http://localhost:3001"

# Redis Configuration (Optional)
REDIS_URL="redis://localhost:6379"
REDIS_TTL=3600

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH="./uploads"

# Email Configuration (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="NextGentra <noreply@nextgentra.com>"
```

### 🗃️ Thiết lập Database

#### Option 1: Sử dụng Database hiện có (database.sql)

```bash
# Tạo database
createdb nextgentra_db

# Import schema từ database.sql
psql -d nextgentra_db -f database.sql

# Generate Prisma client
npx prisma generate

# Sync Prisma schema with existing database
npx prisma db pull
```

#### Option 2: Sử dụng Prisma Migrations

```bash
# Generate Prisma client
npx prisma generate

# Run migrations để tạo tables
npx prisma migrate dev --name init

# Seed database với dữ liệu mẫu (optional)
npx prisma db seed
```

### 🏃‍♂️ Chạy ứng dụng

#### Development Mode
```bash
# Start development server với auto-reload
npm run start:dev

# hoặc watch mode
npm run dev
```

#### Production Mode
```bash
# Build ứng dụng
npm run build

# Start production server  
npm run start:prod
```

#### Debug Mode
```bash
# Start với debugger
npm run start:debug
```

### 🐳 Chạy với Docker

#### Sử dụng Docker Compose (Khuyên dùng)

```bash
# Start tất cả services (API + Database + Redis + Adminer)
docker-compose up -d

# Xem logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Build và chạy Docker image riêng lẻ

```bash
# Build image
docker build -t nextgentra-service .

# Run container
docker run -p 3000:3000 --env-file .env nextgentra-service
```

## 📖 Sử dụng API

### 🌐 Endpoints chính

Sau khi chạy ứng dụng, bạn có thể truy cập:

- **API Base URL**: `http://localhost:3000/api`
- **Swagger Documentation**: `http://localhost:3000/api/docs`
- **Health Check**: `http://localhost:3000/api/health`

### 🎯 API Bài giảng (Lessons)

#### ➕ Tạo bài giảng mới
```http
POST /api/lessons
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "title": "Lập trình JavaScript cơ bản",
  "description": "Khóa học JavaScript từ cơ bản đến nâng cao",
  "durationMinutes": 60,
  "difficultyLevel": "beginner",
  "objectives": [
    "Hiểu cú pháp JavaScript cơ bản",
    "Viết được function đơn giản"
  ],
  "tags": ["javascript", "frontend", "web"],
  "status": "draft"
}
```

#### 📋 Lấy danh sách bài giảng
```http
GET /api/lessons?page=1&limit=10&search=javascript&difficultyLevel=beginner
```

#### 🔍 Lấy chi tiết bài giảng
```http
GET /api/lessons/550e8400-e29b-41d4-a716-446655440000
```

#### ✏️ Cập nhật bài giảng
```http
PATCH /api/lessons/550e8400-e29b-41d4-a716-446655440000
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "title": "JavaScript ES6+ Advanced",
  "status": "published"
}
```

#### 🗑️ Xóa bài giảng
```http
DELETE /api/lessons/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <jwt-token>
```

#### 📋 Nhân bản bài giảng
```http
POST /api/lessons/clone
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "sourceId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 📊 Response Format

Tất cả API responses đều có format chuẩn:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Lập trình JavaScript cơ bản",
  "description": "Khóa học JavaScript từ cơ bản đến nâng cao",
  "authorId": "author-uuid",
  "durationMinutes": 60,
  "difficultyLevel": "beginner",
  "objectives": ["Hiểu cú pháp JavaScript cơ bản"],
  "prerequisites": ["Biết HTML cơ bản"],
  "tags": ["javascript", "frontend"],
  "status": "published",
  "createdAt": "2024-01-20T10:30:00.000Z",
  "updatedAt": "2024-01-20T15:45:00.000Z",
  "author": {
    "id": "author-uuid",
    "fullName": "Nguyễn Văn A",
    "email": "author@example.com"
  }
}
```

## 🗄️ Database Schema

### 🎯 Bảng chính cho Lessons

```sql
-- Lesson Templates (Mẫu bài giảng)
lesson_templates {
  id: UUID (Primary Key)
  title: VARCHAR(255)
  description: TEXT
  learning_area_id: UUID (Foreign Key)
  author_id: UUID (Foreign Key)  
  duration_minutes: INTEGER
  difficulty_level: VARCHAR(20)
  objectives: TEXT[]
  prerequisites: TEXT[]
  tags: TEXT[]
  is_public: BOOLEAN
  status: VARCHAR(20) -- draft, published, archived
  version: VARCHAR(20)
  created_at: TIMESTAMPTZ
  updated_at: TIMESTAMPTZ
}

-- Lesson Activities (Hoạt động trong bài giảng)
lesson_activities {
  id: UUID (Primary Key)
  template_id: UUID (Foreign Key)
  title: VARCHAR(255)
  phase_id: INTEGER (Foreign Key)
  activity_type: VARCHAR(50)
  duration_minutes: INTEGER
  position: INTEGER
  content: JSONB
}
```

### 🔗 Relationships

- `lesson_templates` → `users` (author_id)
- `lesson_templates` → `learning_areas` (learning_area_id)  
- `lesson_activities` → `lesson_templates` (template_id)
- `lesson_activities` → `learning_phases` (phase_id)

## 🧪 Testing

### Unit Tests
```bash
# Chạy unit tests
npm run test

# Test với coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### E2E Tests
```bash
# Chạy end-to-end tests
npm run test:e2e
```

### API Testing với Postman/Insomnia

Import Swagger JSON từ `http://localhost:3000/api/docs-json` vào Postman để test API endpoints.

## 🔧 Development Scripts

```bash
# Development commands
npm run start:dev          # Start development server
npm run start:debug        # Start with debugger
npm run start:prod         # Start production server

# Build commands
npm run build              # Build application
npm run build:watch        # Build với watch mode

# Database commands
npx prisma migrate dev     # Run migrations (development)
npx prisma migrate deploy  # Deploy migrations (production)
npx prisma studio          # Open Prisma Studio GUI
npx prisma generate        # Generate Prisma client
npx prisma db push         # Push schema changes
npx prisma db pull         # Pull schema from database

# Code quality
npm run lint               # Run ESLint
npm run lint:fix           # Fix ESLint issues
npm run format             # Format code with Prettier

# Testing
npm run test               # Unit tests
npm run test:e2e           # End-to-end tests
npm run test:cov           # Test coverage
```

## 📁 Cấu trúc Project

```
nextgentra_service/
├── src/
│   ├── auth/              # Authentication module
│   ├── lessons/           # 🎯 Lessons CRUD module (MAIN)
│   │   ├── dto/           # Data Transfer Objects
│   │   ├── entities/      # Response entities
│   │   ├── lessons.controller.ts
│   │   ├── lessons.service.ts
│   │   └── lessons.module.ts
│   ├── courses/           # Courses module
│   ├── users/             # Users module  
│   ├── classes/           # Classes module
│   ├── organizations/     # Organizations module
│   ├── prisma/            # Prisma service
│   │   ├── prisma.service.ts
│   │   └── prisma.module.ts
│   ├── health/            # Health check module
│   ├── app.module.ts      # Main app module
│   └── main.ts            # Application entry point
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── migrations/        # Database migrations
├── docker-compose.yml     # Docker services
├── Dockerfile            # Docker image config
├── package.json          # Dependencies
├── README.md            # 📖 This file
└── .env.example         # Environment template
```

## 🔒 Security Features

- **JWT Authentication** - Token-based authentication
- **Input Validation** - Request validation với class-validator
- **CORS Protection** - Cross-origin request configuration  
- **Rate Limiting** - API rate limiting (planning)
- **Helmet.js** - Security headers
- **SQL Injection Protection** - Prisma ORM built-in protection

## 🚀 Deployment

### Production Environment

```bash
# Build for production
npm run build

# Set environment variables
export NODE_ENV=production
export DATABASE_URL="your-production-db-url"

# Run migrations
npx prisma migrate deploy

# Start production server
npm run start:prod
```

### Docker Production

```bash
# Build production image
docker build -t nextgentra-service:latest .

# Run production container
docker run -d \
  --name nextgentra-service \
  -p 3000:3000 \
  --env-file .env.production \
  nextgentra-service:latest
```

## 📊 Monitoring & Logging

- **Health Checks** - `/api/health` endpoint
- **Database Health** - `/api/health/database` endpoint
- **Application Logs** - Structured logging với Winston
- **Performance Metrics** - Response time tracking
- **Error Tracking** - Comprehensive error handling

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - xem file [LICENSE](LICENSE) để biết chi tiết.

## 🆘 Support & Troubleshooting

### Common Issues

#### 1. Database Connection Error
```bash
# Check database status
pg_ctl status

# Restart PostgreSQL
sudo service postgresql restart

# Test connection
psql -h localhost -p 5432 -U nextgentra -d nextgentra_db
```

#### 2. Prisma Client Error
```bash
# Regenerate Prisma client
npx prisma generate

# Reset database (⚠️ Careful in production)
npx prisma migrate reset
```

#### 3. Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm run start:dev
```

### 📞 Contact & Support

- **Email**: support@nextgentra.com
- **Documentation**: [API Docs](http://localhost:3000/api/docs)
- **Issues**: [GitHub Issues](https://github.com/your-org/nextgentra-service/issues)

---

## 🎯 Roadmap

- [ ] **Authentication System** - Complete JWT auth implementation
- [ ] **File Upload** - Support for lesson attachments
- [ ] **Real-time Features** - WebSocket support for live lessons
- [ ] **Advanced Search** - Elasticsearch integration
- [ ] **Analytics** - Learning analytics and reporting
- [ ] **Mobile API** - Mobile app API optimizations
- [ ] **Microservices** - Split into microservices architecture

---

**🎓 NextGentra Service** - *Empowering Education Through Technology*