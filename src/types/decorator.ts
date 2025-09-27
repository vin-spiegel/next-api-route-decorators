import type { ZodSchema } from 'zod';
import type { MiddlewareFunction } from './handler';

export interface DecoratorMetadata {
  auth?: boolean;
  bodySchema?: ZodSchema;
  responses?: ResponseMetadata[];
  cors?: CorsOptions;
  rateLimit?: RateLimitOptions;
  cache?: CacheOptions;
  customMiddleware?: MiddlewareFunction<any>[];
  openapi?: OpenApiMetadata;
}

export interface ResponseMetadata {
  status: number;
  schema: ZodSchema;
  description?: string;
}

export interface CorsOptions {
  origin?: string | string[];
  methods?: string[];
  allowedHeaders?: string[];
  credentials?: boolean;
}

export interface RateLimitOptions {
  window: string;
  max: number;
}

export interface CacheOptions {
  ttl: number;
  key?: (context: any) => string;
}

export interface OpenApiMetadata {
  summary?: string;
  description?: string;
  tags?: string[];
  operationId?: string;
}
