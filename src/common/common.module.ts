import { Module, Global } from '@nestjs/common';
import { AppLoggerService } from './logger/logger.service';
import { AllExceptionsFilter } from './filters/http-exception.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

@Global()
@Module({
  providers: [AppLoggerService, AllExceptionsFilter, LoggingInterceptor],
  exports: [AppLoggerService, AllExceptionsFilter, LoggingInterceptor],
})
export class CommonModule {}