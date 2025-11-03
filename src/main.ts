import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';

import { AppModule } from './app.module';
import { AppLoggerService } from './common/logger/logger.service';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PrismaService } from './prisma/prisma.service';
import { API_PREFIX } from './common/constants/api.constants';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, {
      bufferLogs: true,
    });
    
    // Get services
    const configService = app.get(ConfigService);
    const logger = app.get(AppLoggerService);
    const reflector = app.get(Reflector);
    
    // Use our custom logger
    app.useLogger(logger);
    
    logger.log('🚀 Starting NextGentra Service...', 'Bootstrap');

    // Configuration
    const port = configService.get<number>('PORT', 3000);
    const apiPrefix = configService.get<string>('API_PREFIX', API_PREFIX);
    logger.log(`🔧 Configuration loaded - Port: ${port}, API Prefix: ${apiPrefix}`, 'Bootstrap');

    // Security middleware
    app.use(helmet());
    app.use(compression());
    logger.log('🔒 Security middleware enabled', 'Bootstrap');

    // CORS configuration
    app.enableCors({
      origin: configService.get<string>('CORS_ORIGIN', '*'),
      credentials: true,
    });
    logger.log('🌐 CORS configured', 'Bootstrap');

    // Global prefix
    app.setGlobalPrefix(apiPrefix);

    // API versioning
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });

    // Global exception filter
    app.useGlobalFilters(new AllExceptionsFilter(logger));
    
    // Global interceptors
    app.useGlobalInterceptors(new LoggingInterceptor(logger));

    // Global guards (JWT only at global level)
    // Note: Organization and Permission guards are applied at controller level
    const jwtService = app.get(JwtService);
    const prismaService = app.get(PrismaService);
    
    app.useGlobalGuards(new JwtAuthGuard(
      jwtService,
      reflector,
      logger,
      prismaService,
    ));

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: {
          enableImplicitConversion: true,
          excludeExtraneousValues: false,
        },
      }),
    );
    logger.log('✅ Global pipes, filters, interceptors, and guards configured', 'Bootstrap');

    // Swagger documentation
    if (configService.get<string>('NODE_ENV') !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('NextGentra Service API')
        .setDescription('Comprehensive Learning Management System API for NextGentra')
        .setVersion('1.0')
        .setContact(
          'NextGentra Development Team',
          'https://nextgentra.com',
          'support@nextgentra.com'
        )
        .setLicense('MIT', 'https://opensource.org/licenses/MIT')
        .addBearerAuth(
          {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            name: 'JWT',
            description: 'Enter JWT token',
            in: 'header',
          },
          'JWT-auth',
        )
        .addTag('1. Xác thực', 'Đăng nhập và xác thực người dùng')
        .addTag('2. Người dùng', 'Quản lý người dùng')
        .addTag('3. Khóa học', 'Quản lý khóa học')
        .addTag('4. Bài học', 'Quản lý mẫu bài học')
        .addTag('5. Tổ chức', 'Quản lý tổ chức')
        .build();

      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
        swaggerOptions: {
          persistAuthorization: true,
          displayRequestDuration: true,
          docExpansion: 'none',
          filter: true,
          showRequestHeaders: true,
        },
      });
      logger.log('📚 Swagger documentation configured', 'Bootstrap');
    }

    await app.listen(port);
    
    logger.log('', 'Bootstrap');
    logger.log('🎉 NextGentra Service started successfully!', 'Bootstrap');
    logger.log(`🚀 Server running on: http://localhost:${port}/${apiPrefix}`, 'Bootstrap');
    logger.log(`📚 API Documentation: http://localhost:${port}/${apiPrefix}/docs`, 'Bootstrap');
    logger.log(`🔍 Health Check: http://localhost:${port}/${apiPrefix}/health`, 'Bootstrap');
    logger.log('', 'Bootstrap');
    
    // Log successful startup
    logger.logBusiness('application_started', {
      port,
      apiPrefix,
      nodeEnv: configService.get<string>('NODE_ENV'),
    });
  } catch (error) {
    console.error('❌ Failed to start NextGentra Service:', error);
    process.exit(1);
  }
}

// Handle process signals
process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT, shutting down gracefully');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

bootstrap().catch((error) => {
  console.error('❌ Failed to bootstrap application:', error);
  process.exit(1);
});