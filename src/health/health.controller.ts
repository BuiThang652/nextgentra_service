import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiExcludeController } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiExcludeController()
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Health check endpoint',
    description: 'Returns the current health status of the NextGentra Service API'
  })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', example: '2024-01-20T10:30:00.000Z' },
        service: { type: 'string', example: 'NextGentra Service' },
        version: { type: 'string', example: '1.0.0' },
        uptime: { type: 'number', example: 123.456 },
        database: { 
          type: 'object',
          properties: {
            status: { type: 'string', example: 'connected' },
            responseTime: { type: 'number', example: 5.2 }
          }
        }
      }
    }
  })
  async getHealth() {
    return this.healthService.checkHealth();
  }

  @Get('database')
  @ApiOperation({ 
    summary: 'Database health check',
    description: 'Returns the database connection status'
  })
  @ApiResponse({
    status: 200,
    description: 'Database connection status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'connected' },
        responseTime: { type: 'number', example: 5.2 },
        timestamp: { type: 'string', example: '2024-01-20T10:30:00.000Z' }
      }
    }
  })
  async getDatabaseHealth() {
    return this.healthService.checkDatabaseHealth();
  }
}