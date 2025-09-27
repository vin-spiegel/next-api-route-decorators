import type { ZodSchema } from 'zod';

export function validateBody<T>(data: unknown, schema: ZodSchema<T>): T {
  return schema.parse(data);
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public errors: Array<{ path: string; message: string }>,
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}
