import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CourseQueryDto,
  CourseEnrollmentDto,
  CourseSectionDto,
} from './dto/course.dto';
import { CourseEntity } from './entities/course.entity';
import { UserContext } from '../common/utils/super-admin.util';
import { SuperAdminUtil } from '../common/utils/super-admin.util';

@Injectable()
export class CoursesService {
  constructor(
    private prisma: PrismaService,
    private logger: AppLoggerService,
  ) {}

  private convertToEntity(course: any): CourseEntity {
    return new CourseEntity({
      ...course,
      level: course.level as any,
      status: course.status as any,
      enrollmentType: course.enrollmentType as any,
      price: course.price ? Number(course.price) : undefined,
      salePrice: course.salePrice ? Number(course.salePrice) : undefined,
      objectives: course.objectives as string[],
      prerequisites: course.prerequisites as string[],
      tags: course.tags as string[],
      metadata: course.metadata as Record<string, any>,
    });
  }

  async create(createCourseDto: CreateCourseDto, userContext: UserContext): Promise<CourseEntity> {
    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, createCourseDto.organizationId, true);
    // Check if code is unique (if provided)
    if (createCourseDto.code) {
      const existingCourse = await this.prisma.course.findFirst({
        where: { code: createCourseDto.code },
      });

      if (existingCourse) {
        throw new ConflictException(
          `Course with code '${createCourseDto.code}' already exists`,
        );
      }
    }

    // Validate author exists
    const author = await this.prisma.user.findUnique({
      where: { id: createCourseDto.authorId },
    });
    if (!author) {
      throw new NotFoundException(`Author with ID ${createCourseDto.authorId} not found`);
    }

    // Validate organization exists (if provided)
    if (createCourseDto.organizationId) {
      const organization = await this.prisma.organization.findUnique({
        where: { id: createCourseDto.organizationId },
      });
      if (!organization) {
        throw new NotFoundException(
          `Organization with ID ${createCourseDto.organizationId} not found`,
        );
      }
    }

    const course = await this.prisma.course.create({
      data: {
        ...createCourseDto,
        objectives: createCourseDto.objectives || [],
        prerequisites: createCourseDto.prerequisites || [],
        tags: createCourseDto.tags || [],
        metadata: createCourseDto.metadata || {},
      },
    });

    return this.convertToEntity(course);
  }

  async findAll(query: CourseQueryDto, userContext: UserContext): Promise<{
    data: CourseEntity[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      search,
      authorId,
      organizationId,
      learningAreaId,
      level,
      status,
      enrollmentType,
      certificateEnabled,
      includeStats,
      includeAuthor,
      includeOrganization,
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'desc',
    } = query;

    // Build where clause with organization filtering
    const where: Prisma.CourseWhereInput = SuperAdminUtil.buildOrgWhereClause(userContext, false);

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ];
    }

    if (authorId) {
      where.authorId = authorId;
    }

    if (organizationId) {
      where.organizationId = organizationId;
    }

    if (learningAreaId) {
      where.learningAreaId = learningAreaId;
    }

    if (level) {
      where.level = level;
    }

    if (status) {
      where.status = status;
    }

    if (enrollmentType) {
      where.enrollmentType = enrollmentType;
    }

    if (certificateEnabled !== undefined) {
      where.certificateEnabled = certificateEnabled;
    }

    // Build include clause
    const include: Prisma.CourseInclude = {};

    if (includeAuthor) {
      include.author = {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      };
    }

    if (includeOrganization) {
      include.organization = {
        select: {
          id: true,
          name: true,
          code: true,
        },
      };
    }

    if (includeStats) {
      include._count = {
        select: {
          enrollments: true,
          sections: true,
        },
      };
    }

    // Build orderBy clause
    const orderBy: Prisma.CourseOrderByWithRelationInput = {};
    if (sortBy === 'enrollments') {
      orderBy.enrollments = { _count: sortOrder };
    } else {
      orderBy[sortBy as keyof Prisma.CourseOrderByWithRelationInput] = sortOrder;
    }

    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        include,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.course.count({ where }),
    ]);

    const data = courses.map((course) => {
      const courseEntity = this.convertToEntity(course);

      if (includeStats && course._count) {
        courseEntity.enrollmentCount = course._count.enrollments;
        courseEntity.sectionCount = course._count.sections;
      }

      return courseEntity;
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, includeDetails = false, userContext: UserContext): Promise<CourseEntity> {
    const include: Prisma.CourseInclude = {};

    if (includeDetails) {
      include.author = {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      };
      include.organization = {
        select: {
          id: true,
          name: true,
          code: true,
        },
      };
      include._count = {
        select: {
          enrollments: true,
          sections: true,
        },
      };
    }

    const course = await this.prisma.course.findUnique({
      where: { id },
      include,
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    // Check organization access
    SuperAdminUtil.validateOrgAccess(userContext, course.organizationId, false);

    const courseEntity = this.convertToEntity(course);

    if (includeDetails && course._count) {
      courseEntity.enrollmentCount = course._count.enrollments;
      courseEntity.sectionCount = course._count.sections;
    }

    return courseEntity;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto, userContext: UserContext): Promise<CourseEntity> {
    // Check if course exists
    const existingCourse = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!existingCourse) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    // Check if code is unique (if being updated)
    if (updateCourseDto.code && updateCourseDto.code !== existingCourse.code) {
      const codeExists = await this.prisma.course.findFirst({
        where: {
          code: updateCourseDto.code,
          id: { not: id },
        },
      });

      if (codeExists) {
        throw new ConflictException(
          `Course with code '${updateCourseDto.code}' already exists`,
        );
      }
    }

    const course = await this.prisma.course.update({
      where: { id },
      data: {
        ...updateCourseDto,
      },
    });

    return this.convertToEntity(course);
  }

  async remove(id: string, userContext: UserContext): Promise<void> {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    // Check if course has active enrollments
    if (course._count.enrollments > 0) {
      throw new BadRequestException(
        'Cannot delete course with active enrollments. Archive it instead.',
      );
    }

    await this.prisma.course.delete({
      where: { id },
    });
  }

  async publish(id: string, userContext: UserContext): Promise<CourseEntity> {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    if (course.status === 'published') {
      throw new BadRequestException('Course is already published');
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id },
      data: {
        status: 'published',
        publishedAt: new Date(),
      },
    });

    return this.convertToEntity(updatedCourse);
  }

  async archive(id: string, userContext: UserContext): Promise<CourseEntity> {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    if (course.status === 'archived') {
      throw new BadRequestException('Course is already archived');
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id },
      data: {
        status: 'archived',
      },
    });

    return this.convertToEntity(updatedCourse);
  }

  async enroll(courseId: string, enrollmentDto: CourseEnrollmentDto, userContext: UserContext): Promise<any> {
    // Check if course exists and is published
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    if (course.status !== 'published') {
      throw new BadRequestException('Cannot enroll in unpublished course');
    }

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { id: enrollmentDto.userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${enrollmentDto.userId} not found`);
    }

    // Check if user is already enrolled
    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: {
        courseId_userId: {
          courseId,
          userId: enrollmentDto.userId,
        },
      },
    });

    if (existingEnrollment) {
      throw new ConflictException('User is already enrolled in this course');
    }

    // Check max students limit
    if (course.maxStudents) {
      const currentEnrollments = await this.prisma.enrollment.count({
        where: {
          courseId,
          status: 'active',
        },
      });

      if (currentEnrollments >= course.maxStudents) {
        throw new BadRequestException('Course has reached maximum student capacity');
      }
    }

    const enrollment = await this.prisma.enrollment.create({
      data: {
        courseId,
        userId: enrollmentDto.userId,
        enrolledBy: enrollmentDto.enrolledBy,
        status: 'active',
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return enrollment;
  }

  async getEnrollments(courseId: string, userContext: UserContext): Promise<any[]> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    const enrollments = await this.prisma.enrollment.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });

    return enrollments;
  }

  async getSections(courseId: string, userContext: UserContext): Promise<any[]> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    const sections = await this.prisma.courseSection.findMany({
      where: { courseId },
      include: {
        _count: {
          select: {
            modules: true,
          },
        },
      },
      orderBy: {
        position: 'asc',
      },
    });

    return sections;
  }

  async addSection(courseId: string, sectionDto: CourseSectionDto, userContext: UserContext): Promise<any> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    const section = await this.prisma.courseSection.create({
      data: {
        courseId,
        title: sectionDto.title,
        description: sectionDto.description,
        position: sectionDto.position,
      },
    });

    return section;
  }

  async getStatistics(userContext: UserContext): Promise<any> {
    const [
      totalCourses,
      publishedCourses,
      draftCourses,
      archivedCourses,
      totalEnrollments,
      activeEnrollments,
      completedEnrollments,
    ] = await Promise.all([
      this.prisma.course.count(),
      this.prisma.course.count({ where: { status: 'published' } }),
      this.prisma.course.count({ where: { status: 'draft' } }),
      this.prisma.course.count({ where: { status: 'archived' } }),
      this.prisma.enrollment.count(),
      this.prisma.enrollment.count({ where: { status: 'active' } }),
      this.prisma.enrollment.count({ where: { status: 'completed' } }),
    ]);

    const popularCourses = await this.prisma.course.findMany({
      include: {
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      orderBy: {
        enrollments: {
          _count: 'desc',
        },
      },
      take: 5,
    });

    return {
      courses: {
        total: totalCourses,
        published: publishedCourses,
        draft: draftCourses,
        archived: archivedCourses,
      },
      enrollments: {
        total: totalEnrollments,
        active: activeEnrollments,
        completed: completedEnrollments,
        completionRate: totalEnrollments > 0 ? (completedEnrollments / totalEnrollments) * 100 : 0,
      },
      popularCourses: popularCourses.map((course) => ({
        id: course.id,
        title: course.title,
        enrollmentCount: course._count.enrollments,
      })),
    };
  }
}