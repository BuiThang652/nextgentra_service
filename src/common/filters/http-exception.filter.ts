import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AppLoggerService } from '../logger/logger.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Lỗi máy chủ nội bộ';
    let details: any = undefined;
    let code: string | undefined = undefined;

    // Handle different exception types
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || exception.message;
        details = (exceptionResponse as any).details;
      } else {
        message = exceptionResponse;
      }
    } else if (exception instanceof PrismaClientKnownRequestError) {
      // Handle Prisma errors
      const prismaError = this.handlePrismaError(exception);
      status = prismaError.status;
      message = prismaError.message;
      code = exception.code;
    } else if (exception instanceof Error) {
      message = exception.message;
      
      // Handle specific error types
      if (exception.name === 'ValidationError') {
        status = HttpStatus.BAD_REQUEST;
        message = 'Lỗi xác thực dữ liệu';
      } else if (exception.name === 'UnauthorizedError') {
        status = HttpStatus.UNAUTHORIZED;
        message = 'Truy cập không được phép';
      }
    }

    // Log error with appropriate level
    const errorLevel = status >= 500 ? 'error' : 'warn';
    const errorContext = `${request.method} ${request.url} - ${request.ip}`;
    
    if (errorLevel === 'error') {
      this.logger.error(
        `HTTP ${status} Error: ${message} | ${errorContext}`,
        exception instanceof Error ? exception.stack : String(exception),
        'HttpExceptionFilter',
      );
    } else {
      this.logger.warn(
        `HTTP ${status} Warning: ${message} | ${errorContext}`,
        'HttpExceptionFilter',
      );
    }

    // Security logging for suspicious activities
    if (status === HttpStatus.UNAUTHORIZED || status === HttpStatus.FORBIDDEN) {
      this.logger.logSecurity('Unauthorized Access Attempt', {
        url: request.url,
        method: request.method,
        userAgent: request.get('user-agent'),
        message,
      }, request.ip);
    }

    // Build error response
    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      ...(code && { code }),
      ...(details && { details }),
      ...(process.env.NODE_ENV === 'development' && {
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    };

    // Remove sensitive information in production
    if (process.env.NODE_ENV === 'production') {
      delete errorResponse.stack;
      
      // Generic message for 5xx errors to avoid information leakage
      if (status >= 500) {
        errorResponse.message = 'Đã xảy ra lỗi máy chủ nội bộ';
      }
    }

    response.status(status).json(errorResponse);
  }

  private handlePrismaError(error: PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2000':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Giá trị được cung cấp quá dài cho trường dữ liệu',
        };
      case 'P2001':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Không tìm thấy bản ghi',
        };
      case 'P2002':
        const field = error.meta?.target || 'trường';
        return {
          status: HttpStatus.CONFLICT,
          message: `Vi phạm ràng buộc duy nhất trên ${field}`,
        };
      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Vi phạm ràng buộc khóa ngoại',
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Không tìm thấy bản ghi để cập nhật',
        };
      default:
        this.logger.error(
          `Unhandled Prisma error: ${error.code} - ${error.message}`,
          error.stack,
          'PrismaError',
        );
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Lỗi thao tác cơ sở dữ liệu',
        };
    }
  }
}