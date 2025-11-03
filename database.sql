-- =============================================
-- NEXTGENTRA LMS - FULL DATABASE SCHEMA
-- =============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "ltree";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================
-- SCHEMA: USERS & PHÂN QUYỀN CHUYÊN NGHIỆP
-- =============================================

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    domain VARCHAR(255),
    settings JSONB DEFAULT '{}',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7) DEFAULT '#666666'
);

INSERT INTO user_statuses (name, description, color) VALUES
('active', 'Người dùng đang hoạt động bình thường', '#10B981'),
('pending', 'Tài khoản đang chờ xác nhận', '#F59E0B'),
('suspended', 'Tài khoản bị tạm khóa', '#EF4444'),
('deactivated', 'Tài khoản đã bị vô hiệu hóa', '#6B7280'),
('archived', 'Tài khoản đã được lưu trữ', '#1F2937');

CREATE TABLE role_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    organization_id UUID REFERENCES organizations(id),
    UNIQUE (name, organization_id)
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    role_group_id UUID REFERENCES role_groups(id),
    organization_id UUID REFERENCES organizations(id),
    is_system_role BOOLEAN DEFAULT FALSE,
    permissions JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (name, organization_id)
);

-- Tạo các vai trò mặc định
INSERT INTO role_groups (id, name, description) VALUES
('11111111-1111-1111-1111-111111111111', 'System', 'System role groups');

INSERT INTO roles (id, name, description, role_group_id, is_system_role, permissions) VALUES
('10000000-0000-0000-0000-000000000001', 'Super Admin', 'Full system access', '11111111-1111-1111-1111-111111111111', TRUE, '{"*": {"*": true}}'),
('10000000-0000-0000-0000-000000000002', 'Admin', 'Organization admin access', '11111111-1111-1111-1111-111111111111', TRUE, '{"users": {"read": true, "create": true, "update": true, "delete": true}, "courses": {"*": true}, "lessons": {"*": true}}'),
('10000000-0000-0000-0000-000000000003', 'Teacher', 'Teacher role', '11111111-1111-1111-1111-111111111111', TRUE, '{"courses": {"read": true, "create": true, "update": true}, "lessons": {"read": true, "create": true, "update": true}}'),
('10000000-0000-0000-0000-000000000004', 'Student', 'Student role', '11111111-1111-1111-1111-111111111111', TRUE, '{"courses": {"read": true}, "lessons": {"read": true}, "assignments": {"read": true, "submit": true}}');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    status_id INTEGER REFERENCES user_statuses(id) DEFAULT 1,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_method VARCHAR(20) DEFAULT 'none',
    organization_id UUID REFERENCES organizations(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    UNIQUE (email, organization_id)
);

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id),
    assigned_by UUID REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, role_id)
);

CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    date_of_birth DATE,
    gender VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    occupation VARCHAR(255),
    education_level VARCHAR(100),
    interests TEXT[],
    website VARCHAR(255),
    social_links JSONB DEFAULT '{}',
    preferences JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}'
);

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    ip_address INET,
    user_agent TEXT,
    device_info JSONB DEFAULT '{}',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tạo bảng quản lý lớp học và lớp-học sinh
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE,
    description TEXT,
    start_date DATE,
    end_date DATE,
    max_students INTEGER DEFAULT 30,
    organization_id UUID REFERENCES organizations(id),
    created_by UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE class_teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'main' CHECK (role IN ('main', 'assistant', 'guest')),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (class_id, teacher_id)
);

CREATE TABLE class_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'completed', 'dropped')),
    UNIQUE (class_id, student_id)
);

-- =============================================
-- SCHEMA: QUẢN TRỊ BÀI GIẢNG
-- =============================================

CREATE TABLE learning_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#3B82F6',
    organization_id UUID REFERENCES organizations(id),
    parent_id UUID REFERENCES learning_areas(id),
    position INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Định nghĩa các giai đoạn học tập
CREATE TABLE learning_phases (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7)
);

INSERT INTO learning_phases (name, description, icon, color) VALUES
('pre_class', 'Hoạt động trước giờ học', 'Book', '#3B82F6'),
('in_class', 'Hoạt động trong giờ học', 'Users', '#10B981'),
('post_class', 'Hoạt động sau giờ học', 'Home', '#F59E0B');

CREATE TABLE lesson_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    learning_area_id UUID REFERENCES learning_areas(id),
    author_id UUID REFERENCES users(id),
    duration_minutes INTEGER DEFAULT 45,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'all_levels')),
    objectives TEXT[],
    prerequisites TEXT[],
    tags TEXT[],
    is_public BOOLEAN DEFAULT FALSE,
    organization_id UUID REFERENCES organizations(id),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    version VARCHAR(20) DEFAULT '1.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE lesson_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES lesson_templates(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    phase_id INTEGER REFERENCES learning_phases(id),
    activity_type VARCHAR(50) NOT NULL CHECK (activity_type IN (
        'reading', 'video', 'audio', 'presentation', 'discussion', 
        'group_work', 'individual_work', 'quiz', 'assignment', 
        'game', 'simulation', 'project', 'reflection', 'other'
    )),
    duration_minutes INTEGER,
    required BOOLEAN DEFAULT TRUE,
    position INTEGER NOT NULL,
    instructions TEXT,
    teacher_notes TEXT,
    preparation_notes TEXT,
    content JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE activity_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id UUID REFERENCES lesson_activities(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    resource_type VARCHAR(50) NOT NULL CHECK (resource_type IN (
        'document', 'presentation', 'image', 'video', 'audio', 
        'link', 'embed', 'code', 'dataset', 'other'
    )),
    url TEXT,
    file_path TEXT,
    file_size BIGINT,
    mime_type VARCHAR(100),
    thumbnail_url TEXT,
    metadata JSONB DEFAULT '{}',
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SCHEMA: QUẢN TRỊ BÀI TẬP
-- =============================================

CREATE TABLE question_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES question_categories(id),
    organization_id UUID REFERENCES organizations(id),
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#8B5CF6',
    position INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE question_types (
    id SERIAL PRIMARY KEY,
    key VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7),
    config_schema JSONB DEFAULT '{}'
);

INSERT INTO question_types (key, name, description, icon, color) VALUES
('multiple_choice', 'Trắc nghiệm một lựa chọn', 'Câu hỏi với nhiều lựa chọn, chỉ chọn 1 đáp án', 'Check', '#3B82F6'),
('multiple_answer', 'Trắc nghiệm nhiều lựa chọn', 'Câu hỏi với nhiều lựa chọn, có thể chọn nhiều đáp án', 'CheckSquare', '#10B981'),
('true_false', 'Đúng/Sai', 'Câu hỏi chỉ có hai lựa chọn đúng hoặc sai', 'ToggleRight', '#F59E0B'),
('fill_blank', 'Điền vào chỗ trống', 'Điền từ hoặc cụm từ vào chỗ trống', 'Edit', '#8B5CF6'),
('matching', 'Ghép nối', 'Ghép các mục ở cột trái với các mục ở cột phải', 'GitMerge', '#EC4899'),
('ordering', 'Sắp xếp thứ tự', 'Sắp xếp các mục theo thứ tự đúng', 'AlignJustify', '#F97316'),
('hotspot', 'Chọn vùng', 'Chọn một hoặc nhiều vùng trên hình ảnh', 'Target', '#14B8A6'),
('essay', 'Tự luận', 'Câu hỏi yêu cầu viết câu trả lời dài', 'FileText', '#6366F1'),
('numeric', 'Số', 'Câu hỏi yêu cầu trả lời bằng số', 'Hash', '#0EA5E9'),
('coding', 'Lập trình', 'Viết code để giải quyết vấn đề', 'Code', '#64748B'),
('file_upload', 'Tải file', 'Tải lên file làm bài tập', 'Upload', '#0F766E'),
('drawing', 'Vẽ', 'Vẽ hoặc phác thảo trên canvas', 'PenTool', '#7C3AED'),
('speech', 'Nói', 'Trả lời bằng giọng nói', 'Mic', '#DB2777'),
('math', 'Toán học', 'Câu hỏi với công thức toán học', 'Calculator', '#CA8A04'),
('interactive', 'Tương tác', 'Câu hỏi yêu cầu tương tác với đối tượng', 'MousePointer', '#4338CA');

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    explanation TEXT,
    question_type_id INTEGER REFERENCES question_types(id),
    category_id UUID REFERENCES question_categories(id),
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard', 'expert')),
    author_id UUID REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    is_public BOOLEAN DEFAULT FALSE,
    options JSONB DEFAULT '{}',
    correct_answer JSONB DEFAULT '{}',
    answer_explanation TEXT,
    hint TEXT,
    tags TEXT[],
    points DECIMAL(6, 2) DEFAULT 1.0,
    time_limit_seconds INTEGER,
    metadata JSONB DEFAULT '{}',
    version VARCHAR(20) DEFAULT '1.0',
    parent_id UUID REFERENCES questions(id),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE question_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    media_type VARCHAR(50) NOT NULL CHECK (media_type IN ('image', 'audio', 'video', 'document', 'other')),
    title VARCHAR(255),
    description TEXT,
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    file_size BIGINT,
    mime_type VARCHAR(100),
    width INTEGER,
    height INTEGER,
    duration INTEGER, -- seconds for audio/video
    position INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE question_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    author_id UUID REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    is_public BOOLEAN DEFAULT FALSE,
    time_limit_minutes INTEGER,
    passing_score DECIMAL(5, 2),
    randomize_questions BOOLEAN DEFAULT FALSE,
    randomize_options BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE question_set_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_set_id UUID REFERENCES question_sets(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    points DECIMAL(6, 2), -- overrides the question's default points
    required BOOLEAN DEFAULT TRUE,
    time_limit_seconds INTEGER, -- overrides the question's default time limit
    UNIQUE (question_set_id, question_id)
);

CREATE TABLE assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    author_id UUID REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    due_type VARCHAR(20) CHECK (due_type IN ('fixed', 'relative', 'none')),
    due_date TIMESTAMP WITH TIME ZONE, -- for fixed due date
    due_days INTEGER, -- for relative due date (days after assignment)
    total_points DECIMAL(6, 2) DEFAULT 100.0,
    passing_score DECIMAL(6, 2) DEFAULT 60.0,
    max_attempts INTEGER DEFAULT 1,
    time_limit_minutes INTEGER,
    show_results VARCHAR(20) CHECK (show_results IN ('after_submission', 'after_due_date', 'after_all_attempts', 'never')),
    show_correct_answers BOOLEAN DEFAULT FALSE,
    randomize_questions BOOLEAN DEFAULT FALSE,
    instructions TEXT,
    tags TEXT[],
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assignment_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE,
    item_type VARCHAR(20) NOT NULL CHECK (item_type IN ('question', 'question_set', 'instructions')),
    question_id UUID REFERENCES questions(id),
    question_set_id UUID REFERENCES question_sets(id),
    instruction_content TEXT,
    position INTEGER NOT NULL,
    points DECIMAL(6, 2),
    required BOOLEAN DEFAULT TRUE,
    time_limit_seconds INTEGER,
    CHECK ((item_type = 'question' AND question_id IS NOT NULL) OR 
           (item_type = 'question_set' AND question_set_id IS NOT NULL) OR 
           (item_type = 'instructions' AND instruction_content IS NOT NULL))
);

-- =============================================
-- SCHEMA: QUẢN TRỊ KHÓA HỌC
-- =============================================

CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE,
    description TEXT,
    short_description VARCHAR(500),
    learning_area_id UUID REFERENCES learning_areas(id),
    cover_image TEXT,
    level VARCHAR(50) CHECK (level IN ('beginner', 'intermediate', 'advanced', 'all_levels')),
    author_id UUID REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    price DECIMAL(10, 2),
    sale_price DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    enrollment_type VARCHAR(20) DEFAULT 'open' CHECK (enrollment_type IN ('open', 'invite', 'approval', 'paid')),
    max_students INTEGER,
    certificate_enabled BOOLEAN DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    estimated_duration_hours INTEGER,
    objectives TEXT[],
    prerequisites TEXT[],
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE course_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    position INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE course_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID NOT NULL REFERENCES course_sections(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    module_type VARCHAR(50) NOT NULL CHECK (module_type IN ('lesson', 'assignment', 'resource', 'discussion', 'other')),
    description TEXT,
    position INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    estimated_time_minutes INTEGER,
    points DECIMAL(6, 2) DEFAULT 0,
    lesson_template_id UUID REFERENCES lesson_templates(id),
    assignment_id UUID REFERENCES assignments(id),
    content JSONB DEFAULT '{}', -- For non-lesson, non-assignment content
    completion_criteria JSONB DEFAULT '{}', -- How to determine completion
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE course_classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    start_date DATE,
    end_date DATE,
    schedule JSONB, -- Days of week, times, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (course_id, class_id)
);

CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    enrolled_by UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('pending', 'active', 'completed', 'dropped', 'expired')),
    completion_percentage DECIMAL(5, 2) DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE,
    expiry_date TIMESTAMP WITH TIME ZONE,
    certificate_issued BOOLEAN DEFAULT FALSE,
    certificate_url TEXT,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    UNIQUE (course_id, user_id)
);

CREATE TABLE module_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    progress_data JSONB DEFAULT '{}', -- Detailed progress data
    time_spent_seconds INTEGER DEFAULT 0,
    last_position VARCHAR(255), -- For resuming (e.g., video timestamp)
    score DECIMAL(6, 2),
    completed_at TIMESTAMP WITH TIME ZONE,
    attempts INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (enrollment_id, module_id)
);

-- =============================================
-- SCHEMA: LỊCH HỌC THEO THỜI GIAN
-- =============================================

CREATE TABLE academic_terms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    organization_id UUID REFERENCES organizations(id),
    description TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE class_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0 = Sunday, 1 = Monday, etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(255),
    recurring BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE class_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    session_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location VARCHAR(255),
    lesson_template_id UUID REFERENCES lesson_templates(id),
    teacher_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    cancellation_reason TEXT,
    is_makeup BOOLEAN DEFAULT FALSE,
    notes TEXT,
    materials_ready BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE session_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    phase_id INTEGER NOT NULL REFERENCES learning_phases(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    activity_type VARCHAR(50) NOT NULL,
    start_time TIME,
    end_time TIME,
    duration_minutes INTEGER,
    content JSONB DEFAULT '{}',
    materials JSONB DEFAULT '{}',
    position INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    completion_criteria JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_session_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    attendance_status VARCHAR(20) DEFAULT 'pending' CHECK (attendance_status IN ('pending', 'present', 'absent', 'late', 'excused')),
    check_in_time TIMESTAMP WITH TIME ZONE,
    check_out_time TIMESTAMP WITH TIME ZONE,
    participation_score INTEGER CHECK (participation_score BETWEEN 0 AND 10),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (session_id, student_id)
);

CREATE TABLE student_activity_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_id UUID NOT NULL REFERENCES session_activities(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'overdue')),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    time_spent_seconds INTEGER DEFAULT 0,
    score DECIMAL(6, 2),
    feedback TEXT,
    submission_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, activity_id)
);

-- =============================================
-- SCHEMA: NHẮN TIN VÀ CÁ NHÂN HÓA
-- =============================================

CREATE TABLE conversation_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50)
);

INSERT INTO conversation_types (name, description, icon) VALUES
('direct', 'Tin nhắn trực tiếp giữa 2 người', 'MessageCircle'),
('group', 'Nhóm chat với nhiều người', 'Users'),
('class', 'Chat của lớp học', 'Briefcase'),
('announcement', 'Thông báo một chiều', 'Bell'),
('system', 'Tin nhắn hệ thống', 'Server');

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255),
    type_id INTEGER REFERENCES conversation_types(id),
    created_by UUID REFERENCES users(id),
    class_id UUID REFERENCES classes(id),
    organization_id UUID REFERENCES organizations(id),
    avatar_url TEXT,
    is_pinned BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('admin', 'member', 'readonly')),
    is_muted BOOLEAN DEFAULT FALSE,
    last_read_at TIMESTAMP WITH TIME ZONE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (conversation_id, user_id)
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id),
    content TEXT,
    parent_id UUID REFERENCES messages(id),
    is_system_message BOOLEAN DEFAULT FALSE,
    has_attachment BOOLEAN DEFAULT FALSE,
    read_by_count INTEGER DEFAULT 0,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMP WITH TIME ZONE,
    deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    width INTEGER,
    height INTEGER,
    duration INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message_read_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (message_id, user_id)
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    notification_type VARCHAR(50) NOT NULL,
    sender_id UUID REFERENCES users(id),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    action_url TEXT,
    object_type VARCHAR(50),
    object_id UUID,
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    icon VARCHAR(50),
    image_url TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bảng cá nhân hóa
CREATE TABLE student_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    learning_style VARCHAR(50),
    preferred_content_types TEXT[],
    preferred_study_time VARCHAR(20),
    difficulty_preference VARCHAR(20),
    content_format_preference JSONB,
    notification_settings JSONB,
    accessibility_settings JSONB,
    ui_preferences JSONB,
    language_preference VARCHAR(10),
    theme VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE learning_pathways (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    goals TEXT[],
    status VARCHAR(20) DEFAULT 'active',
    start_date DATE,
    target_completion_date DATE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE learning_pathway_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pathway_id UUID NOT NULL REFERENCES learning_pathways(id) ON DELETE CASCADE,
    item_type VARCHAR(50) NOT NULL,
    course_id UUID REFERENCES courses(id),
    module_id UUID REFERENCES course_modules(id),
    assignment_id UUID REFERENCES assignments(id),
    custom_title VARCHAR(255),
    custom_description TEXT,
    position INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    insight_type VARCHAR(50) NOT NULL,
    insight_data JSONB NOT NULL,
    relevance_score DECIMAL(3, 2),
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE learning_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recommendation_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    reason TEXT,
    resource_type VARCHAR(50),
    resource_id UUID,
    priority INTEGER DEFAULT 5,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dismissed', 'expired')),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SCHEMA: ANALYTICS & REPORTING
-- =============================================

CREATE TABLE user_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    activity_type VARCHAR(50) NOT NULL,
    object_type VARCHAR(50),
    object_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    device_info JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE learning_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES users(id),
    class_id UUID REFERENCES classes(id),
    course_id UUID REFERENCES courses(id),
    metrics JSONB NOT NULL,
    analysis_period VARCHAR(20) NOT NULL,
    period_start_date DATE,
    period_end_date DATE,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE system_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    stat_date DATE NOT NULL,
    stat_type VARCHAR(50) NOT NULL,
    stat_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (organization_id, stat_date, stat_type)
);

-- =============================================
-- INDEXES & OPTIMIZATIONS
-- =============================================

-- Users & Auth
CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_users_status ON users(status_id);
CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_classes_org ON classes(organization_id);
CREATE INDEX idx_class_teachers_class ON class_teachers(class_id);
CREATE INDEX idx_class_teachers_teacher ON class_teachers(teacher_id);
CREATE INDEX idx_class_students_class ON class_students(class_id);
CREATE INDEX idx_class_students_student ON class_students(student_id);

-- Bài giảng
CREATE INDEX idx_learning_areas_org ON learning_areas(organization_id);
CREATE INDEX idx_learning_areas_parent ON learning_areas(parent_id);
CREATE INDEX idx_lesson_templates_author ON lesson_templates(author_id);
CREATE INDEX idx_lesson_templates_org ON lesson_templates(organization_id);
CREATE INDEX idx_lesson_templates_area ON lesson_templates(learning_area_id);
CREATE INDEX idx_lesson_activities_template ON lesson_activities(template_id);
CREATE INDEX idx_lesson_activities_phase ON lesson_activities(phase_id);
CREATE INDEX idx_activity_resources_activity ON activity_resources(activity_id);

-- Bài tập
CREATE INDEX idx_question_categories_org ON question_categories(organization_id);
CREATE INDEX idx_question_categories_parent ON question_categories(parent_id);
CREATE INDEX idx_questions_type ON questions(question_type_id);
CREATE INDEX idx_questions_category ON questions(category_id);
CREATE INDEX idx_questions_author ON questions(author_id);
CREATE INDEX idx_questions_org ON questions(organization_id);
CREATE INDEX idx_questions_parent ON questions(parent_id);
CREATE INDEX idx_question_media_question ON question_media(question_id);
CREATE INDEX idx_question_sets_author ON question_sets(author_id);
CREATE INDEX idx_question_sets_org ON question_sets(organization_id);
CREATE INDEX idx_question_set_items_set ON question_set_items(question_set_id);
CREATE INDEX idx_question_set_items_question ON question_set_items(question_id);
CREATE INDEX idx_assignments_author ON assignments(author_id);
CREATE INDEX idx_assignments_org ON assignments(organization_id);
CREATE INDEX idx_assignment_items_assignment ON assignment_items(assignment_id);

-- Khóa học
CREATE INDEX idx_courses_author ON courses(author_id);
CREATE INDEX idx_courses_org ON courses(organization_id);
CREATE INDEX idx_courses_area ON courses(learning_area_id);
CREATE INDEX idx_course_sections_course ON course_sections(course_id);
CREATE INDEX idx_course_modules_section ON course_modules(section_id);
CREATE INDEX idx_course_modules_lesson ON course_modules(lesson_template_id);
CREATE INDEX idx_course_modules_assignment ON course_modules(assignment_id);
CREATE INDEX idx_course_classes_course ON course_classes(course_id);
CREATE INDEX idx_course_classes_class ON course_classes(class_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_status ON enrollments(status);
CREATE INDEX idx_module_progress_enrollment ON module_progress(enrollment_id);
CREATE INDEX idx_module_progress_module ON module_progress(module_id);
CREATE INDEX idx_module_progress_status ON module_progress(status);

-- Lịch học
CREATE INDEX idx_academic_terms_org ON academic_terms(organization_id);
CREATE INDEX idx_class_schedules_class ON class_schedules(class_id);
CREATE INDEX idx_class_sessions_class ON class_sessions(class_id);
CREATE INDEX idx_class_sessions_template ON class_sessions(lesson_template_id);
CREATE INDEX idx_class_sessions_teacher ON class_sessions(teacher_id);
CREATE INDEX idx_class_sessions_date ON class_sessions(session_date);
CREATE INDEX idx_session_activities_session ON session_activities(session_id);
CREATE INDEX idx_session_activities_phase ON session_activities(phase_id);
CREATE INDEX idx_student_session_status_session ON student_session_status(session_id);
CREATE INDEX idx_student_session_status_student ON student_session_status(student_id);
CREATE INDEX idx_student_activity_progress_student ON student_activity_progress(student_id);
CREATE INDEX idx_student_activity_progress_activity ON student_activity_progress(activity_id);
CREATE INDEX idx_student_activity_progress_status ON student_activity_progress(status);

-- Nhắn tin
CREATE INDEX idx_conversations_creator ON conversations(created_by);
CREATE INDEX idx_conversations_class ON conversations(class_id);
CREATE INDEX idx_conversations_org ON conversations(organization_id);
CREATE INDEX idx_conversation_participants_conversation ON conversation_participants(conversation_id);
CREATE INDEX idx_conversation_participants_user ON conversation_participants(user_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_parent ON messages(parent_id);
CREATE INDEX idx_messages_created ON messages(created_at);
CREATE INDEX idx_message_attachments_message ON message_attachments(message_id);
CREATE INDEX idx_message_read_status_message ON message_read_status(message_id);
CREATE INDEX idx_message_read_status_user ON message_read_status(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at);

-- Cá nhân hóa
CREATE INDEX idx_student_preferences_student ON student_preferences(student_id);
CREATE INDEX idx_learning_pathways_student ON learning_pathways(student_id);
CREATE INDEX idx_learning_pathway_items_pathway ON learning_pathway_items(pathway_id);
CREATE INDEX idx_learning_pathway_items_course ON learning_pathway_items(course_id);
CREATE INDEX idx_learning_pathway_items_status ON learning_pathway_items(status);
CREATE INDEX idx_student_insights_student ON student_insights(student_id);
CREATE INDEX idx_student_insights_type ON student_insights(insight_type);
CREATE INDEX idx_learning_recommendations_student ON learning_recommendations(student_id);
CREATE INDEX idx_learning_recommendations_status ON learning_recommendations(status);

-- Analytics
CREATE INDEX idx_user_activities_user ON user_activities(user_id);
CREATE INDEX idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX idx_user_activities_created ON user_activities(created_at);
CREATE INDEX idx_learning_analytics_student ON learning_analytics(student_id);
CREATE INDEX idx_learning_analytics_class ON learning_analytics(class_id);
CREATE INDEX idx_learning_analytics_course ON learning_analytics(course_id);
CREATE INDEX idx_system_statistics_org ON system_statistics(organization_id);
CREATE INDEX idx_system_statistics_date ON system_statistics(stat_date);
CREATE INDEX idx_system_statistics_type ON system_statistics(stat_type);

-- Full text search (using 'simple' configuration as 'vietnamese' doesn't exist by default)
-- Note: For Vietnamese text search, you may need to install and configure a Vietnamese text search dictionary
CREATE INDEX idx_questions_content_search ON questions USING gin(to_tsvector('simple', title || ' ' || content));
CREATE INDEX idx_courses_search ON courses USING gin(to_tsvector('simple', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_lesson_templates_search ON lesson_templates USING gin(to_tsvector('simple', title || ' ' || COALESCE(description, '')));

-- =============================================
-- FUNCTIONS & PROCEDURES
-- =============================================

-- Function để tính điểm và tiến độ cho enrollment
CREATE OR REPLACE FUNCTION update_enrollment_progress()
RETURNS TRIGGER AS $$
DECLARE
    total_modules INTEGER;
    completed_modules INTEGER;
    total_points DECIMAL(6, 2);
    earned_points DECIMAL(6, 2);
    completion DECIMAL(5, 2);
BEGIN
    -- Lấy tổng số module trong khóa học
    SELECT COUNT(*) INTO total_modules
    FROM course_modules cm
    JOIN course_sections cs ON cm.section_id = cs.id
    WHERE cs.course_id = (SELECT course_id FROM enrollments WHERE id = NEW.enrollment_id);
    
    -- Lấy số module đã hoàn thành
    SELECT COUNT(*) INTO completed_modules
    FROM module_progress
    WHERE enrollment_id = NEW.enrollment_id AND status = 'completed';
    
    -- Lấy tổng điểm có thể đạt được
    SELECT COALESCE(SUM(cm.points), 0) INTO total_points
    FROM course_modules cm
    JOIN course_sections cs ON cm.section_id = cs.id
    WHERE cs.course_id = (SELECT course_id FROM enrollments WHERE id = NEW.enrollment_id);
    
    -- Lấy tổng điểm đã đạt được
    SELECT COALESCE(SUM(mp.score), 0) INTO earned_points
    FROM module_progress mp
    WHERE mp.enrollment_id = NEW.enrollment_id;
    
    -- Tính phần trăm hoàn thành
    IF total_modules > 0 THEN
        completion := (completed_modules::DECIMAL / total_modules) * 100;
    ELSE
        completion := 0;
    END IF;
    
    -- Cập nhật enrollment
    UPDATE enrollments 
    SET 
        completion_percentage = completion,
        metadata = jsonb_set(
            metadata, 
            '{progress}', 
            jsonb_build_object(
                'total_modules', total_modules,
                'completed_modules', completed_modules,
                'total_points', total_points,
                'earned_points', earned_points
            )
        ),
        updated_at = NOW()
    WHERE id = NEW.enrollment_id;
    
    -- Kiểm tra hoàn thành
    IF completion >= 100 AND (SELECT status FROM enrollments WHERE id = NEW.enrollment_id) = 'active' THEN
        UPDATE enrollments
        SET status = 'completed', completed_at = NOW()
        WHERE id = NEW.enrollment_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_enrollment_progress
AFTER INSERT OR UPDATE ON module_progress
FOR EACH ROW
EXECUTE FUNCTION update_enrollment_progress();

-- Function để duplicate một bài giảng
CREATE OR REPLACE FUNCTION duplicate_lesson_template(
    source_template_id UUID,
    new_author_id UUID DEFAULT NULL,
    new_title TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    new_template_id UUID;
    activity_rec RECORD;
    new_activity_id UUID;
    resource_rec RECORD;
BEGIN
    -- Lấy thông tin author gốc nếu không cung cấp
    IF new_author_id IS NULL THEN
        SELECT author_id INTO new_author_id FROM lesson_templates WHERE id = source_template_id;
    END IF;

    -- Tạo bài giảng mới
    INSERT INTO lesson_templates (
        title, description, learning_area_id, author_id,
        duration_minutes, difficulty_level, objectives, prerequisites,
        tags, is_public, organization_id, status, version
    )
    SELECT
        COALESCE(new_title, title || ' (Sao chép)'),
        description, learning_area_id, new_author_id,
        duration_minutes, difficulty_level, objectives, prerequisites,
        tags, FALSE, organization_id, 'draft', '1.0'
    FROM lesson_templates
    WHERE id = source_template_id
    RETURNING id INTO new_template_id;
    
    -- Copy các hoạt động
    FOR activity_rec IN SELECT * FROM lesson_activities WHERE template_id = source_template_id ORDER BY position LOOP
        INSERT INTO lesson_activities (
            template_id, title, description, phase_id, activity_type,
            duration_minutes, required, position, instructions,
            teacher_notes, preparation_notes, content
        ) VALUES (
            new_template_id, activity_rec.title, activity_rec.description, activity_rec.phase_id, activity_rec.activity_type,
            activity_rec.duration_minutes, activity_rec.required, activity_rec.position, activity_rec.instructions,
            activity_rec.teacher_notes, activity_rec.preparation_notes, activity_rec.content
        ) RETURNING id INTO new_activity_id;
        
        -- Copy resources cho từng hoạt động
        FOR resource_rec IN SELECT * FROM activity_resources WHERE activity_id = activity_rec.id ORDER BY position LOOP
            INSERT INTO activity_resources (
                activity_id, title, description, resource_type,
                url, file_path, file_size, mime_type, thumbnail_url, metadata, position
            ) VALUES (
                new_activity_id, resource_rec.title, resource_rec.description, resource_rec.resource_type,
                resource_rec.url, resource_rec.file_path, resource_rec.file_size, resource_rec.mime_type,
                resource_rec.thumbnail_url, resource_rec.metadata, resource_rec.position
            );
        END LOOP;
    END LOOP;
    
    -- Ghi lại hoạt động
    INSERT INTO user_activities (
        user_id, activity_type, object_type, object_id, 
        details
    ) VALUES (
        new_author_id, 
        'duplicate', 
        'lesson_template', 
        new_template_id,
        jsonb_build_object(
            'source_template_id', source_template_id,
            'source_title', (SELECT title FROM lesson_templates WHERE id = source_template_id)
        )
    );
    
    RETURN new_template_id;
END;
$$ LANGUAGE plpgsql;

-- Function để duplicate một bài tập
CREATE OR REPLACE FUNCTION duplicate_assignment(
    source_assignment_id UUID,
    new_author_id UUID DEFAULT NULL,
    new_title TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    new_assignment_id UUID;
    item_rec RECORD;
BEGIN
    -- Lấy thông tin author gốc nếu không cung cấp
    IF new_author_id IS NULL THEN
        SELECT author_id INTO new_author_id FROM assignments WHERE id = source_assignment_id;
    END IF;

    -- Tạo bài tập mới
    INSERT INTO assignments (
        title, description, author_id, organization_id,
        due_type, due_days, total_points, passing_score,
        max_attempts, time_limit_minutes, show_results, show_correct_answers,
        randomize_questions, instructions, tags, status
    )
    SELECT
        COALESCE(new_title, title || ' (Sao chép)'),
        description, new_author_id, organization_id,
        due_type, due_days, total_points, passing_score,
        max_attempts, time_limit_minutes, show_results, show_correct_answers,
        randomize_questions, instructions, tags, 'draft'
    FROM assignments
    WHERE id = source_assignment_id
    RETURNING id INTO new_assignment_id;
    
    -- Copy items từ assignment gốc
    FOR item_rec IN SELECT * FROM assignment_items WHERE assignment_id = source_assignment_id ORDER BY position LOOP
        INSERT INTO assignment_items (
            assignment_id, item_type, question_id, question_set_id,
            instruction_content, position, points, required, time_limit_seconds
        ) VALUES (
            new_assignment_id, item_rec.item_type, item_rec.question_id, item_rec.question_set_id,
            item_rec.instruction_content, item_rec.position, item_rec.points, item_rec.required, item_rec.time_limit_seconds
        );
    END LOOP;
    
    -- Ghi lại hoạt động
    INSERT INTO user_activities (
        user_id, activity_type, object_type, object_id, 
        details
    ) VALUES (
        new_author_id, 
        'duplicate', 
        'assignment', 
        new_assignment_id,
        jsonb_build_object(
            'source_assignment_id', source_assignment_id,
            'source_title', (SELECT title FROM assignments WHERE id = source_assignment_id)
        )
    );
    
    RETURN new_assignment_id;
END;
$$ LANGUAGE plpgsql;

-- Function để duplicate một câu hỏi
CREATE OR REPLACE FUNCTION duplicate_question(
    source_question_id UUID,
    new_author_id UUID DEFAULT NULL,
    new_title TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    new_question_id UUID;
    media_rec RECORD;
BEGIN
    -- Lấy thông tin author gốc nếu không cung cấp
    IF new_author_id IS NULL THEN
        SELECT author_id INTO new_author_id FROM questions WHERE id = source_question_id;
    END IF;

    -- Tạo câu hỏi mới
    INSERT INTO questions (
        title, content, explanation, question_type_id, category_id,
        difficulty, author_id, organization_id, is_public,
        options, correct_answer, answer_explanation, hint,
        tags, points, time_limit_seconds, metadata, version,
        parent_id, status
    )
    SELECT
        COALESCE(new_title, title || ' (Sao chép)'),
        content, explanation, question_type_id, category_id,
        difficulty, new_author_id, organization_id, FALSE,
        options, correct_answer, answer_explanation, hint,
        tags, points, time_limit_seconds, metadata, '1.0',
        source_question_id, 'draft'
    FROM questions
    WHERE id = source_question_id
    RETURNING id INTO new_question_id;
    
    -- Copy media
    FOR media_rec IN SELECT * FROM question_media WHERE question_id = source_question_id ORDER BY position LOOP
        INSERT INTO question_media (
            question_id, media_type, title, description,
            file_url, thumbnail_url, file_size, mime_type,
            width, height, duration, position
        ) VALUES (
            new_question_id, media_rec.media_type, media_rec.title, media_rec.description,
            media_rec.file_url, media_rec.thumbnail_url, media_rec.file_size, media_rec.mime_type,
            media_rec.width, media_rec.height, media_rec.duration, media_rec.position
        );
    END LOOP;
    
    -- Ghi lại hoạt động
    INSERT INTO user_activities (
        user_id, activity_type, object_type, object_id, 
        details
    ) VALUES (
        new_author_id, 
        'duplicate', 
        'question', 
        new_question_id,
        jsonb_build_object(
            'source_question_id', source_question_id,
            'source_title', (SELECT title FROM questions WHERE id = source_question_id)
        )
    );
    
    RETURN new_question_id;
END;
$$ LANGUAGE plpgsql;

-- Function để duplicate một khóa học
CREATE OR REPLACE FUNCTION duplicate_course(
    source_course_id UUID,
    new_author_id UUID DEFAULT NULL,
    new_title TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    new_course_id UUID;
    section_rec RECORD;
    new_section_id UUID;
    module_rec RECORD;
    new_module_id UUID;
    original_author UUID;
BEGIN
    -- Lấy thông tin author gốc nếu không cung cấp
    SELECT author_id INTO original_author FROM courses WHERE id = source_course_id;
    
    IF new_author_id IS NULL THEN
        new_author_id := original_author;
    END IF;

    -- Tạo khóa học mới
    INSERT INTO courses (
        title, code, description, short_description, learning_area_id,
        cover_image, level, author_id, organization_id, price,
        sale_price, status, enrollment_type, max_students, certificate_enabled,
        estimated_duration_hours, objectives, prerequisites, tags, metadata
    )
    SELECT
        COALESCE(new_title, title || ' (Sao chép)'),
        code || '-COPY', description, short_description, learning_area_id,
        cover_image, level, new_author_id, organization_id, price,
        sale_price, 'draft', enrollment_type, max_students, certificate_enabled,
        estimated_duration_hours, objectives, prerequisites, tags, metadata
    FROM courses
    WHERE id = source_course_id
    RETURNING id INTO new_course_id;
    
    -- Copy các section
    FOR section_rec IN SELECT * FROM course_sections WHERE course_id = source_course_id ORDER BY position LOOP
        INSERT INTO course_sections (
            course_id, title, description, position
        ) VALUES (
            new_course_id, section_rec.title, section_rec.description, section_rec.position
        ) RETURNING id INTO new_section_id;
        
        -- Copy các module trong section
        FOR module_rec IN SELECT * FROM course_modules WHERE section_id = section_rec.id ORDER BY position LOOP
            INSERT INTO course_modules (
                section_id, title, module_type, description,
                position, is_required, estimated_time_minutes, points,
                lesson_template_id, assignment_id, content, completion_criteria
            ) VALUES (
                new_section_id, module_rec.title, module_rec.module_type, module_rec.description,
                module_rec.position, module_rec.is_required, module_rec.estimated_time_minutes, module_rec.points,
                module_rec.lesson_template_id, module_rec.assignment_id, module_rec.content, module_rec.completion_criteria
            );
        END LOOP;
    END LOOP;
    
    -- Ghi lại hoạt động
    INSERT INTO user_activities (
        user_id, activity_type, object_type, object_id, 
        details
    ) VALUES (
        new_author_id, 
        'duplicate', 
        'course', 
        new_course_id,
        jsonb_build_object(
            'source_course_id', source_course_id,
            'source_title', (SELECT title FROM courses WHERE id = source_course_id)
        )
    );
    
    RETURN new_course_id;
END;
$$ LANGUAGE plpgsql;