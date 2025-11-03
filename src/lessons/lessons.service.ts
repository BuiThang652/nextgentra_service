import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import { CreateLessonTemplateDto } from './dto/create-lesson-template.dto';
import { UpdateLessonTemplateDto } from './dto/update-lesson-template.dto';
import { QueryLessonTemplatesDto } from './dto/query-lesson-templates.dto';
import { CloneLessonTemplateDto } from './dto/clone-lesson-template.dto';
import { LessonTemplateEntity } from './entities/lesson-template.entity';

@Injectable()
export class LessonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLoggerService,
  ) {}

  /**
   * ➕ Tạo bài giảng mới
   */
  async create(createLessonDto: CreateLessonTemplateDto, authorId: string): Promise<LessonTemplateEntity> {
    try {
      this.logger.log(`Creating new lesson template: "${createLessonDto.title}" by user ${authorId}`);

      // Validate learning area if provided
      if (createLessonDto.learningAreaId) {
        const learningArea = await this.prisma.learningArea.findUnique({
          where: { id: createLessonDto.learningAreaId }
        });
        
        if (!learningArea) {
          throw new BadRequestException('Learning area not found');
        }
      }

      const lessonTemplate = await this.prisma.lessonTemplate.create({
        data: {
          title: createLessonDto.title,
          description: createLessonDto.description,
          learningAreaId: createLessonDto.learningAreaId,
          authorId,
          durationMinutes: createLessonDto.durationMinutes || 45,
          difficultyLevel: createLessonDto.difficultyLevel || 'beginner',
          objectives: createLessonDto.objectives || [],
          prerequisites: createLessonDto.prerequisites || [],
          tags: createLessonDto.tags || [],
          isPublic: createLessonDto.isPublic || false,
          status: createLessonDto.status || 'draft',
          version: createLessonDto.version || '1.0',
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
          learningArea: {
            select: {
              id: true,
              name: true,
              description: true,
              icon: true,
              color: true,
            },
          },
          activities: {
            select: {
              id: true,
              title: true,
              description: true,
              activityType: true,
              durationMinutes: true,
              position: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      this.logger.log(`✅ Lesson template created successfully: ${lessonTemplate.id}`);
      return new LessonTemplateEntity(lessonTemplate);
    } catch (error) {
      this.logger.error(`❌ Failed to create lesson template: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 📋 Lấy danh sách bài giảng với phân trang và lọc
   */
  async findAll(query: QueryLessonTemplatesDto, userId?: string): Promise<{
    data: LessonTemplateEntity[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    try {
      const { page = 1, limit = 10, search, learningAreaId, authorId, difficultyLevel, status, tag, sortBy = 'createdAt', sortOrder = 'desc' } = query;
      
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

      // Only show published lessons for non-authors unless they specify authorId
      if (!authorId && userId) {
        where.OR = [
          { status: 'published' },
          { authorId: userId },
        ];
      } else if (!authorId) {
        where.status = 'published';
      }

      if (search) {
        where.OR = where.OR || [];
        where.OR.push(
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        );
      }

      if (learningAreaId) {
        where.learningAreaId = learningAreaId;
      }

      if (authorId) {
        where.authorId = authorId;
      }

      if (difficultyLevel) {
        where.difficultyLevel = difficultyLevel;
      }

      if (status) {
        where.status = status;
      }

      if (tag) {
        where.tags = {
          has: tag,
        };
      }

      // Get total count
      const total = await this.prisma.lessonTemplate.count({ where });

      // Get lessons with pagination
      const lessons = await this.prisma.lessonTemplate.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
          learningArea: {
            select: {
              id: true,
              name: true,
              description: true,
              icon: true,
              color: true,
            },
          },
          activities: {
            select: {
              id: true,
              title: true,
              description: true,
              activityType: true,
              durationMinutes: true,
              position: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      const totalPages = Math.ceil(total / limit);

      this.logger.log(`📋 Found ${lessons.length} lesson templates (page ${page}/${totalPages})`);

      return {
        data: lessons.map(lesson => new LessonTemplateEntity(lesson)),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    } catch (error) {
      this.logger.error(`❌ Failed to fetch lesson templates: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 🔍 Lấy chi tiết bài giảng theo ID
   */
  async findOne(id: string, userId?: string): Promise<LessonTemplateEntity> {
    try {
      this.logger.log(`Fetching lesson template: ${id}`);

      const lessonTemplate = await this.prisma.lessonTemplate.findUnique({
        where: { id },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
          learningArea: {
            select: {
              id: true,
              name: true,
              description: true,
              icon: true,
              color: true,
            },
          },
          activities: {
            select: {
              id: true,
              title: true,
              description: true,
              activityType: true,
              durationMinutes: true,
              position: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      if (!lessonTemplate) {
        throw new NotFoundException('Lesson template not found');
      }

      // Check if user can access this lesson
      if (lessonTemplate.status !== 'published' && lessonTemplate.authorId !== userId) {
        throw new ForbiddenException('You do not have permission to access this lesson');
      }

      this.logger.log(`✅ Lesson template found: ${lessonTemplate.title}`);
      return new LessonTemplateEntity(lessonTemplate);
    } catch (error) {
      this.logger.error(`❌ Failed to fetch lesson template ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * ✏️ Chỉnh sửa bài giảng
   */
  async update(id: string, updateLessonDto: UpdateLessonTemplateDto, userId: string): Promise<LessonTemplateEntity> {
    try {
      this.logger.log(`Updating lesson template: ${id} by user ${userId}`);

      // Check if lesson exists and user has permission
      const existingLesson = await this.prisma.lessonTemplate.findUnique({
        where: { id },
      });

      if (!existingLesson) {
        throw new NotFoundException('Lesson template not found');
      }

      if (existingLesson.authorId !== userId) {
        throw new ForbiddenException('You can only update your own lesson templates');
      }

      // Validate learning area if provided
      if (updateLessonDto.learningAreaId) {
        const learningArea = await this.prisma.learningArea.findUnique({
          where: { id: updateLessonDto.learningAreaId }
        });
        
        if (!learningArea) {
          throw new BadRequestException('Learning area not found');
        }
      }

      const updatedLesson = await this.prisma.lessonTemplate.update({
        where: { id },
        data: {
          ...(updateLessonDto.title && { title: updateLessonDto.title }),
          ...(updateLessonDto.description !== undefined && { description: updateLessonDto.description }),
          ...(updateLessonDto.learningAreaId !== undefined && { learningAreaId: updateLessonDto.learningAreaId }),
          ...(updateLessonDto.durationMinutes && { durationMinutes: updateLessonDto.durationMinutes }),
          ...(updateLessonDto.difficultyLevel && { difficultyLevel: updateLessonDto.difficultyLevel }),
          ...(updateLessonDto.objectives && { objectives: updateLessonDto.objectives }),
          ...(updateLessonDto.prerequisites && { prerequisites: updateLessonDto.prerequisites }),
          ...(updateLessonDto.tags && { tags: updateLessonDto.tags }),
          ...(updateLessonDto.isPublic !== undefined && { isPublic: updateLessonDto.isPublic }),
          ...(updateLessonDto.status && { status: updateLessonDto.status }),
          ...(updateLessonDto.version && { version: updateLessonDto.version }),
          updatedAt: new Date(),
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
          learningArea: {
            select: {
              id: true,
              name: true,
              description: true,
              icon: true,
              color: true,
            },
          },
          activities: {
            select: {
              id: true,
              title: true,
              description: true,
              activityType: true,
              durationMinutes: true,
              position: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      this.logger.log(`✅ Lesson template updated successfully: ${updatedLesson.id}`);
      return new LessonTemplateEntity(updatedLesson);
    } catch (error) {
      this.logger.error(`❌ Failed to update lesson template ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 🗑️ Xóa bài giảng
   */
  async remove(id: string, userId: string): Promise<{ message: string; id: string }> {
    try {
      this.logger.log(`Deleting lesson template: ${id} by user ${userId}`);

      // Check if lesson exists and user has permission
      const existingLesson = await this.prisma.lessonTemplate.findUnique({
        where: { id },
      });

      if (!existingLesson) {
        throw new NotFoundException('Lesson template not found');
      }

      if (existingLesson.authorId !== userId) {
        throw new ForbiddenException('You can only delete your own lesson templates');
      }

      // Check if lesson is being used in any courses or classes
      const usage = await this.prisma.courseModule.findFirst({
        where: { lessonTemplateId: id },
      });

      if (usage) {
        throw new BadRequestException('Cannot delete lesson template that is being used in courses');
      }

      await this.prisma.lessonTemplate.delete({
        where: { id },
      });

      this.logger.log(`✅ Lesson template deleted successfully: ${id}`);
      return {
        message: 'Lesson template deleted successfully',
        id,
      };
    } catch (error) {
      this.logger.error(`❌ Failed to delete lesson template ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 📋 Nhân bản bài giảng
   */
  async clone(cloneDto: CloneLessonTemplateDto, userId: string): Promise<LessonTemplateEntity> {
    try {
      this.logger.log(`Cloning lesson template: ${cloneDto.sourceId} by user ${userId}`);

      // Get the source lesson
      const sourceLesson = await this.prisma.lessonTemplate.findUnique({
        where: { id: cloneDto.sourceId },
        include: {
          activities: {
            include: {
              resources: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      if (!sourceLesson) {
        throw new NotFoundException('Source lesson template not found');
      }

      // Check if user can access the source lesson
      if (sourceLesson.status !== 'published' && sourceLesson.authorId !== userId) {
        throw new ForbiddenException('You do not have permission to clone this lesson template');
      }

      // Create cloned lesson
      const clonedLesson = await this.prisma.lessonTemplate.create({
        data: {
          title: `${sourceLesson.title} (Copy)`,
          description: sourceLesson.description,
          learningAreaId: sourceLesson.learningAreaId,
          authorId: userId,
          durationMinutes: sourceLesson.durationMinutes,
          difficultyLevel: sourceLesson.difficultyLevel,
          objectives: sourceLesson.objectives,
          prerequisites: sourceLesson.prerequisites,
          tags: sourceLesson.tags,
          isPublic: false, // Always start as private
          status: 'draft', // Always start as draft
          version: '1.0', // Reset version
          activities: {
            create: sourceLesson.activities.map((activity, index) => ({
              title: activity.title,
              description: activity.description,
              phaseId: activity.phaseId,
              activityType: activity.activityType,
              durationMinutes: activity.durationMinutes,
              required: activity.required,
              position: activity.position,
              instructions: activity.instructions,
              teacherNotes: activity.teacherNotes,
              preparationNotes: activity.preparationNotes,
              content: activity.content,
              resources: {
                create: activity.resources.map((resource, resourceIndex) => ({
                  title: resource.title,
                  description: resource.description,
                  resourceType: resource.resourceType,
                  url: resource.url,
                  filePath: resource.filePath,
                  fileSize: resource.fileSize,
                  mimeType: resource.mimeType,
                  thumbnailUrl: resource.thumbnailUrl,
                  metadata: resource.metadata,
                  position: resource.position,
                })),
              },
            })),
          },
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
              avatarUrl: true,
            },
          },
          learningArea: {
            select: {
              id: true,
              name: true,
              description: true,
              icon: true,
              color: true,
            },
          },
          activities: {
            select: {
              id: true,
              title: true,
              description: true,
              activityType: true,
              durationMinutes: true,
              position: true,
            },
            orderBy: {
              position: 'asc',
            },
          },
        },
      });

      this.logger.log(`✅ Lesson template cloned successfully: ${clonedLesson.id}`);
      return new LessonTemplateEntity(clonedLesson);
    } catch (error) {
      this.logger.error(`❌ Failed to clone lesson template ${cloneDto.sourceId}: ${error.message}`, error.stack);
      throw error;
    }
  }
}