import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { AppLoggerService } from '../common/logger/logger.service';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly logger: AppLoggerService) {
    super({
      log: ['query', 'error', 'info', 'warn'],
    });
  }

  async onModuleInit() {
    try {
      await super.$connect();
      this.logger.log('✅ Database connected successfully');
    } catch (error) {
      this.logger.error('❌ Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await super.$disconnect();
      this.logger.log('🔌 Database disconnected successfully');
    } catch (error) {
      this.logger.error('❌ Failed to disconnect from database', error);
    }
  }

  /**
   * Clean database for testing purposes
   * WARNING: This will delete all data!
   */
  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production environment');
    }

    // Clean specific tables in order to avoid foreign key constraints
    const tablesToClean = [
      'message_read_status',
      'message_attachments', 
      'messages',
      'conversation_participants',
      'conversations',
      'student_activity_progress',
      'session_activities',
      'student_session_status',
      'class_sessions',
      'class_schedules',
      'class_students',
      'class_teachers',
      'module_progress',
      'enrollments',
      'course_classes',
      'course_modules',
      'course_sections',
      'lesson_activities',
      'activity_resources',
      'assignment_items',
      'question_set_items',
      'question_media',
      'user_sessions',
      'user_profiles',
      'user_roles',
      'lesson_templates',
      'questions',
      'question_sets',
      'assignments',
      'courses',
      'classes',
      'users'
    ];

    for (const table of tablesToClean) {
      try {
        await super.$executeRawUnsafe(`DELETE FROM ${table}`);
      } catch (error) {
        // Ignore if table doesn't exist
        this.logger.warn(`Could not clean table ${table}: ${error.message}`, 'PrismaService');
      }
    }
  }

  /**
   * Execute raw SQL query
   */
  async executeRaw(query: string, ...values: any[]) {
    return super.$executeRawUnsafe(query, ...values);
  }

  /**
   * Query raw SQL
   */
  async queryRaw<T = any>(query: string, ...values: any[]): Promise<T> {
    return super.$queryRawUnsafe(query, ...values) as T;
  }
}