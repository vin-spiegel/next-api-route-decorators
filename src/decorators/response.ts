import type { ZodSchema } from 'zod';
import type { ApiHandler } from '../types';
import { mergeMetadata } from '../core/metadata';

export function response<TSchema extends ZodSchema>(
  status: number,
  schema: TSchema,
  description?: string,
) {
  return function <TAuth extends boolean = false>(
    target: ApiHandler<unknown, unknown, TAuth>,
  ): ApiHandler<unknown, TSchema['_output'], TAuth> {
    mergeMetadata(target, {
      responses: [{ status, schema, description }],
    });
    return target as any;
  };
}
