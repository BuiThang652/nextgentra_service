import {
  IsString,
  IsInt,
  IsOptional,
  IsEnum,
  validateSync,
  Min,
  Max,
} from 'class-validator';
import { plainToInstance, Transform } from 'class-transformer';

enum Environment {
  Development = 'development',
  Staging = 'staging',
  Production = 'production',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  PORT: number = 3000;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  @IsOptional()
  JWT_SECRET: string = 'your-super-secret-jwt-key-change-in-production';

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN: string = '7d';

  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  BCRYPT_ROUNDS: number = 12;

  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  RATE_LIMIT_TTL: number = 60;

  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  RATE_LIMIT_MAX: number = 100;

  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  MAX_FILE_SIZE_MB: number = 10;

  @IsString()
  @IsOptional()
  CORS_ORIGIN: string = '*';

  @IsString()
  @IsOptional()
  LOG_LEVEL: string = 'info';

  // Redis configuration for caching/sessions
  @IsString()
  @IsOptional()
  REDIS_HOST: string = 'localhost';

  @IsInt()
  @Min(1)
  @Max(65535)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  REDIS_PORT: number = 6379;

  @IsString()
  @IsOptional()
  REDIS_PASSWORD: string;

  // Email configuration
  @IsString()
  @IsOptional()
  SMTP_HOST: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  @Transform(({ value }) => parseInt(value, 10))
  @IsOptional()
  SMTP_PORT: number = 587;

  @IsString()
  @IsOptional()
  SMTP_USER: string;

  @IsString()
  @IsOptional()
  SMTP_PASS: string;

  @IsString()
  @IsOptional()
  FROM_EMAIL: string;

  // File storage configuration
  @IsString()
  @IsOptional()
  UPLOAD_PATH: string = './uploads';

  @IsString()
  @IsOptional()
  STATIC_PATH: string = './public';
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors.map((error) => {
      const constraints = Object.values(error.constraints || {});
      return `${error.property}: ${constraints.join(', ')}`;
    });
    
    throw new Error(`Configuration validation error:\n${errorMessages.join('\n')}`);
  }

  return validatedConfig;
}

export interface Config {
  port: number;
  database: {
    url: string;
  };
  auth: {
    jwtSecret: string;
    jwtExpiresIn: string;
    bcryptRounds: number;
  };
  rateLimit: {
    ttl: number;
    max: number;
  };
  file: {
    maxSizeMB: number;
    uploadPath: string;
    staticPath: string;
  };
  cors: {
    origin: string;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
  };
  smtp: {
    host?: string;
    port: number;
    user?: string;
    pass?: string;
    fromEmail?: string;
  };
  app: {
    nodeEnv: Environment;
    logLevel: string;
  };
}

export const getConfig = (): Config => {
  const env = process.env as any;
  
  return {
    port: env.PORT || 3000,
    database: {
      url: env.DATABASE_URL,
    },
    auth: {
      jwtSecret: env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
      jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
      bcryptRounds: env.BCRYPT_ROUNDS || 12,
    },
    rateLimit: {
      ttl: env.RATE_LIMIT_TTL || 60,
      max: env.RATE_LIMIT_MAX || 100,
    },
    file: {
      maxSizeMB: env.MAX_FILE_SIZE_MB || 10,
      uploadPath: env.UPLOAD_PATH || './uploads',
      staticPath: env.STATIC_PATH || './public',
    },
    cors: {
      origin: env.CORS_ORIGIN || '*',
    },
    redis: {
      host: env.REDIS_HOST || 'localhost',
      port: env.REDIS_PORT || 6379,
      password: env.REDIS_PASSWORD,
    },
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
      fromEmail: env.FROM_EMAIL,
    },
    app: {
      nodeEnv: env.NODE_ENV || Environment.Development,
      logLevel: env.LOG_LEVEL || 'info',
    },
  };
};