import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLoggerService } from '../common/logger/logger.service';

@Injectable()
export class HealthService {
  private readonly startTime = Date.now();

  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: AppLoggerService,
  ) {}

  async checkHealth() {
    const timestamp = new Date().toISOString();
    const uptime = (Date.now() - this.startTime) / 1000;

    try {
      const databaseHealth = await this.checkDatabaseHealth();

      return {
        status: 'ok',
        timestamp,
        service: 'NextGentra Service',
        version: '1.0.0',
        uptime,
        database: databaseHealth,
      };
    } catch (error) {
      this.logger.error('Health check failed', error);
      return {
        status: 'error',
        timestamp,
        service: 'NextGentra Service',
        version: '1.0.0',
        uptime,
        error: error.message,
      };
    }
  }

  async checkDatabaseHealth() {
    const startTime = Date.now();
    
    try {
      // Simple query to test database connectivity
      await this.prisma.queryRaw('SELECT 1 as health_check');
      
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'connected',
        responseTime,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('Database health check failed', error);
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'disconnected',
        responseTime,
        timestamp: new Date().toISOString(),
        error: error.message,
      };
    }
  }
}