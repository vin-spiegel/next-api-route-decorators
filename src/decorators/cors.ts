import type { ApiHandler, CorsOptions } from '../types';
import { mergeMetadata } from '../core/metadata';

export function cors(options: CorsOptions = {}) {
  return function <TAuth extends boolean = false>(
    target: ApiHandler<unknown, unknown, TAuth>,
  ): ApiHandler<unknown, unknown, TAuth> {
    mergeMetadata(target, {
      cors: {
        origin: options.origin || '*',
        methods: options.methods || ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: options.allowedHeaders || ['Content-Type', 'Authorization'],
        credentials: options.credentials || false,
      }
    });
    return target;
  };
}
