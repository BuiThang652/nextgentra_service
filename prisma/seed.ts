import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Create sample organization
  const organization = await prisma.organization.upsert({
    where: { code: 'NEXTGENTRA' },
    update: {},
    create: {
      name: 'NextGentra Academy',
      code: 'NEXTGENTRA',
      description: 'Leading online learning platform for technology education',
      domain: 'nextgentra.com',
      settings: {
        allowPublicRegistration: true,
        defaultTheme: 'light',
        enableNotifications: true
      },
      active: true,
    },
  });

  console.log('✅ Created organization:', organization.name);

  // 2. Create user statuses
  const activeStatus = await prisma.userStatus.upsert({
    where: { name: 'active' },
    update: {},
    create: {
      name: 'active',
      description: 'Active user account',
      color: '#22C55E'
    }
  });

  const pendingStatus = await prisma.userStatus.upsert({
    where: { name: 'pending' },
    update: {},
    create: {
      name: 'pending', 
      description: 'Pending email verification',
      color: '#F59E0B'
    }
  });

  console.log('✅ Created user statuses');

  // 3. Create learning phases
  const phases = [
    { name: 'warm_up', description: 'Khởi động', icon: '🔥', color: '#EF4444' },
    { name: 'presentation', description: 'Trình bày', icon: '📊', color: '#3B82F6' },
    { name: 'practice', description: 'Thực hành', icon: '💪', color: '#10B981' },
    { name: 'production', description: 'Sản xuất', icon: '🚀', color: '#8B5CF6' },
    { name: 'wrap_up', description: 'Tổng kết', icon: '🎯', color: '#F59E0B' },
  ];

  for (const phase of phases) {
    await prisma.learningPhase.upsert({
      where: { name: phase.name },
      update: {},
      create: phase,
    });
  }

  console.log('✅ Created learning phases');

  // 4. Create question types
  const questionTypes = [
    {
      key: 'multiple_choice',
      name: 'Trắc nghiệm một đáp án',
      description: 'Câu hỏi trắc nghiệm với một đáp án đúng',
      icon: '🔘',
      color: '#3B82F6',
      configSchema: {
        type: 'object',
        properties: {
          options: { type: 'array', items: { type: 'string' } },
          correctAnswer: { type: 'number' }
        }
      }
    },
    {
      key: 'multiple_select',
      name: 'Trắc nghiệm nhiều đáp án',
      description: 'Câu hỏi trắc nghiệm với nhiều đáp án đúng',
      icon: '☑️',
      color: '#10B981',
      configSchema: {
        type: 'object',
        properties: {
          options: { type: 'array', items: { type: 'string' } },
          correctAnswers: { type: 'array', items: { type: 'number' } }
        }
      }
    },
    {
      key: 'text_input',
      name: 'Nhập văn bản',
      description: 'Câu hỏi yêu cầu nhập văn bản tự do',
      icon: '📝',
      color: '#8B5CF6',
      configSchema: {
        type: 'object',
        properties: {
          placeholder: { type: 'string' },
          maxLength: { type: 'number' }
        }
      }
    },
  ];

  for (const questionType of questionTypes) {
    await prisma.questionType.upsert({
      where: { key: questionType.key },
      update: {},
      create: questionType,
    });
  }

  console.log('✅ Created question types');

  // 5. Create conversation types
  const conversationTypes = [
    { name: 'class_discussion', description: 'Thảo luận lớp học', icon: '💬' },
    { name: 'private_message', description: 'Tin nhắn riêng tư', icon: '💌' },
    { name: 'course_forum', description: 'Diễn đàn khóa học', icon: '📋' },
    { name: 'announcement', description: 'Thông báo', icon: '📢' },
  ];

  for (const type of conversationTypes) {
    await prisma.conversationType.upsert({
      where: { name: type.name },
      update: {},
      create: type,
    });
  }

  console.log('✅ Created conversation types');

  // 6. Create learning areas
  const learningAreas = [
    {
      name: 'Lập trình Web',
      description: 'Phát triển ứng dụng web frontend và backend',
      icon: '🌐',
      color: '#3B82F6',
      organizationId: organization.id,
      position: 1
    },
    {
      name: 'Data Science',
      description: 'Khoa học dữ liệu và machine learning',
      icon: '📊',
      color: '#10B981',
      organizationId: organization.id,
      position: 2
    },
    {
      name: 'Mobile Development',
      description: 'Phát triển ứng dụng di động',
      icon: '📱',
      color: '#8B5CF6',
      organizationId: organization.id,
      position: 3
    },
    {
      name: 'DevOps',
      description: 'Triển khai và vận hành hệ thống',
      icon: '⚙️',
      color: '#F59E0B',
      organizationId: organization.id,
      position: 4
    }
  ];

  const createdLearningAreas = [];
  for (const area of learningAreas) {
    try {
      // Try to find existing area first
      let createdArea = await prisma.learningArea.findFirst({
        where: { 
          name: area.name,
          organizationId: area.organizationId 
        }
      });
      
      if (!createdArea) {
        createdArea = await prisma.learningArea.create({
          data: area
        });
      }
      
      createdLearningAreas.push(createdArea);
    } catch (error) {
      console.warn(`Could not create learning area ${area.name}:`, error.message);
    }
  }

  console.log('✅ Created learning areas');

  // 7. Create sample users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const teacher = await prisma.user.upsert({
    where: { 
      email_organizationId: {
        email: 'teacher@nextgentra.com',
        organizationId: organization.id
      }
    },
    update: {},
    create: {
      email: 'teacher@nextgentra.com',
      username: 'teacher_nextgentra',
      passwordHash: hashedPassword,
      fullName: 'Nguyễn Văn Giáo',
      displayName: 'Thầy Giáo',
      statusId: activeStatus.id,
      organizationId: organization.id,
      emailVerified: true,
    },
  });

  const student = await prisma.user.upsert({
    where: { 
      email_organizationId: {
        email: 'student@nextgentra.com',
        organizationId: organization.id
      }
    },
    update: {},
    create: {
      email: 'student@nextgentra.com',
      username: 'student_nextgentra',
      passwordHash: hashedPassword,
      fullName: 'Trần Thị Học',
      displayName: 'Học Sinh',
      statusId: activeStatus.id,
      organizationId: organization.id,
      emailVerified: true,
    },
  });

  console.log('✅ Created sample users');

  // 8. Create sample lesson templates
  const webLearningArea = createdLearningAreas.find(area => area.name === 'Lập trình Web');

  const jsLesson = await prisma.lessonTemplate.create({
    data: {
      title: 'JavaScript ES6+ Cơ bản',
      description: 'Tìm hiểu các tính năng mới của JavaScript ES6+ bao gồm arrow functions, destructuring, modules và async/await.',
      learningAreaId: webLearningArea?.id,
      authorId: teacher.id,
      durationMinutes: 90,
      difficultyLevel: 'beginner',
      objectives: [
        'Hiểu và sử dụng arrow functions',
        'Làm việc với destructuring assignments',
        'Sử dụng template literals hiệu quả',
        'Áp dụng async/await trong JavaScript'
      ],
      prerequisites: [
        'Biết HTML cơ bản',
        'Hiểu JavaScript cơ bản (variables, functions, loops)'
      ],
      tags: ['javascript', 'es6', 'frontend', 'web-development'],
      isPublic: true,
      status: 'published',
      version: '1.0',
    },
  });

  const reactLesson = await prisma.lessonTemplate.create({
    data: {
      title: 'React Hooks - useState và useEffect',
      description: 'Học cách sử dụng React Hooks để quản lý state và side effects trong functional components.',
      learningAreaId: webLearningArea?.id,
      authorId: teacher.id,
      durationMinutes: 120,
      difficultyLevel: 'intermediate',
      objectives: [
        'Hiểu lifecycle của React components',
        'Sử dụng useState để quản lý state',
        'Áp dụng useEffect cho side effects',
        'Tối ưu performance với dependency array'
      ],
      prerequisites: [
        'Thành thạo JavaScript ES6+',
        'Biết React cơ bản',
        'Hiểu JSX syntax'
      ],
      tags: ['react', 'hooks', 'frontend', 'javascript'],
      isPublic: true,
      status: 'published',
      version: '1.0',
    },
  });

  console.log('✅ Created sample lesson templates');

  // 9. Create lesson activities
  const warmUpPhase = await prisma.learningPhase.findFirst({ where: { name: 'warm_up' } });
  const presentationPhase = await prisma.learningPhase.findFirst({ where: { name: 'presentation' } });
  const practicePhase = await prisma.learningPhase.findFirst({ where: { name: 'practice' } });

  const jsActivities = [
    {
      templateId: jsLesson.id,
      title: 'Khởi động: Review JavaScript cơ bản',
      description: 'Ôn tập lại kiến thức JavaScript cơ bản trước khi học ES6+',
      phaseId: warmUpPhase!.id,
      activityType: 'discussion',
      durationMinutes: 10,
      position: 1,
      instructions: 'Thảo luận những khái niệm JavaScript nào các bạn đã biết',
      teacherNotes: 'Tập trung vào var, function, object literals',
      content: {
        questions: [
          'Sự khác biệt giữa var và let là gì?',
          'Khi nào nên sử dụng const?'
        ]
      }
    },
    {
      templateId: jsLesson.id,
      title: 'Giới thiệu Arrow Functions',
      description: 'Tìm hiểu cú pháp và ưu điểm của arrow functions',
      phaseId: presentationPhase!.id,
      activityType: 'presentation',
      durationMinutes: 20,
      position: 2,
      instructions: 'Quan sát code examples và so sánh với function truyền thống',
      teacherNotes: 'Nhấn mạnh lexical this binding',
      content: {
        slides: [
          'Cú pháp cơ bản: () => {}',
          'Implicit return với expression',
          'Lexical this binding'
        ]
      }
    },
    {
      templateId: jsLesson.id,
      title: 'Thực hành: Chuyển đổi functions',
      description: 'Chuyển đổi traditional functions thành arrow functions',
      phaseId: practicePhase!.id,
      activityType: 'coding_exercise',
      durationMinutes: 30,
      position: 3,
      instructions: 'Hoàn thành các bài tập chuyển đổi function',
      teacherNotes: 'Hỗ trợ học viên gặp khó khăn với this binding',
      content: {
        exercises: [
          'Convert function declaration to arrow function',
          'Fix this binding issues',
          'Create higher-order functions with arrows'
        ]
      }
    }
  ];

  for (const activity of jsActivities) {
    await prisma.lessonActivity.create({ data: activity });
  }

  console.log('✅ Created lesson activities');

  // 10. Create sample course
  const course = await prisma.course.create({
    data: {
      title: 'Lập trình Web Frontend với React',
      code: 'WEB-REACT-2024',
      description: 'Khóa học toàn diện về phát triển web frontend với React, từ cơ bản đến nâng cao.',
      shortDescription: 'Học React từ zero đến hero với các dự án thực tế',
      learningAreaId: webLearningArea?.id,
      authorId: teacher.id,
      organizationId: organization.id,
      level: 'intermediate',
      price: 1500000, // 1.5 triệu VND
      status: 'published',
      enrollmentType: 'open',
      estimatedDurationHours: 40,
      objectives: [
        'Xây dựng ứng dụng React hoàn chỉnh',
        'Quản lý state với hooks và context',
        'Tích hợp API và xử lý async operations',
        'Deploy ứng dụng lên production'
      ],
      prerequisites: [
        'HTML/CSS thành thạo',
        'JavaScript ES6+ cơ bản',
        'Hiểu về Git và GitHub'
      ],
      tags: ['react', 'frontend', 'javascript', 'web-development'],
      publishedAt: new Date(),
    },
  });

  console.log('✅ Created sample course');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`- Organization: ${organization.name}`);
  console.log(`- Learning Areas: ${createdLearningAreas.length}`);
  console.log(`- Users: Teacher (${teacher.email}) & Student (${student.email})`);
  console.log(`- Lesson Templates: 2`);
  console.log(`- Course: ${course.title}`);
  console.log('\n🔑 Test Credentials:');
  console.log('Teacher: teacher@nextgentra.com / password123');
  console.log('Student: student@nextgentra.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });