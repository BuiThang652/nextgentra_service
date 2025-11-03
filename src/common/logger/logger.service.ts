import { Injectable, LoggerService, LogLevel } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppLoggerService implements LoggerService {
  private logLevels: LogLevel[] = ['error', 'warn', 'log'];

  constructor(private configService: ConfigService) {
    const env = this.configService.get('NODE_ENV');
    if (env === 'development') {
      this.logLevels = ['error', 'warn', 'log', 'debug', 'verbose'];
    }
  }

  log(message: any, context?: string) {
    this.printMessage(message, 'log', context);
  }

  error(message: any, trace?: string, context?: string) {
    this.printMessage(message, 'error', context, trace);
  }

  warn(message: any, context?: string) {
    this.printMessage(message, 'warn', context);
  }

  debug(message: any, context?: string) {
    if (this.logLevels.includes('debug')) {
      this.printMessage(message, 'debug', context);
    }
  }

  verbose(message: any, context?: string) {
    if (this.logLevels.includes('verbose')) {
      this.printMessage(message, 'verbose', context);
    }
  }

  private printMessage(
    message: any,
    logLevel: LogLevel,
    context?: string,
    trace?: string,
  ) {
    const timestamp = new Date().toISOString();
    const level = logLevel.toUpperCase().padEnd(7);
    const ctx = context ? `[${context}]` : '';
    const pid = `[${process.pid}]`;
    
    const logMessage = `${timestamp} ${level} ${pid} ${ctx} ${message}`;
    
    // Use appropriate console method based on log level
    switch (logLevel) {
      case 'error':
        console.error(logMessage);
        break;
      case 'warn':
        console.warn(logMessage);
        break;
      case 'debug':
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }
    
    if (trace) {
      console.error(trace);
    }
  }

  /**
   * Format structured data for logging
   */
  formatData(data: any): string {
    if (typeof data === 'object') {
      return JSON.stringify(data, null, 2);
    }
    return String(data);
  }

  /**
   * Log HTTP request details
   */
  logRequest(method: string, url: string, ip: string, userAgent?: string, userId?: string) {
    const user = userId ? `[User: ${userId}]` : '';
    this.log(`${method} ${url} - ${ip} ${user} - ${userAgent}`, 'HTTP');
  }

  /**
   * Log HTTP response details
   */
  logResponse(method: string, url: string, statusCode: number, responseTime: number, contentLength?: number) {
    const size = contentLength ? `${contentLength}b` : '0b';
    this.log(`${method} ${url} ${statusCode} ${size} - ${responseTime}ms`, 'HTTP');
  }

  /**
   * Log database operations
   */
  logDatabase(operation: string, table: string, duration?: number, error?: any) {
    if (error) {
      this.error(`DB ${operation} on ${table} failed: ${error.message}`, error.stack, 'Database');
    } else {
      const time = duration ? ` (${duration}ms)` : '';
      this.debug(`DB ${operation} on ${table}${time}`, 'Database');
    }
  }

  /**
   * Log security events
   */
  logSecurity(event: string, details: any, ip?: string) {
    const location = ip ? ` from ${ip}` : '';
    this.warn(`Security Event: ${event}${location} - ${this.formatData(details)}`, 'Security');
  }

  /**
   * Log business events
   */
  logBusiness(event: string, data: any, userId?: string) {
    const user = userId ? ` by user ${userId}` : '';
    this.log(`Business Event: ${event}${user} - ${this.formatData(data)}`, 'Business');
  }
}