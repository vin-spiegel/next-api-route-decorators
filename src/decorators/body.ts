import type { ZodSchema } from 'zod';
import type { ApiHandler } from '../types';
import { mergeMetadata } from '../core/metadata';

export function body<TSchema extends ZodSchema>(schema: TSchema) {
  return function <TAuth extends boolean = false>(
    target: ApiHandler<unknown, unknown, TAuth>,
  ): ApiHandler<TSchema['_output'], unknown, TAuth> {
    mergeMetadata(target, { bodySchema: schema });
    return target as any;
  };
}
