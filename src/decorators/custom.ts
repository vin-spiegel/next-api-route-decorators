import type { ApiHandler, MiddlewareFunction } from '../types';
import { mergeMetadata } from '../core/metadata';

export function custom<TAuth extends boolean = false>(
  middleware: MiddlewareFunction<TAuth>,
) {
  return function (
    target: ApiHandler<unknown, unknown, TAuth>,
  ): ApiHandler<unknown, unknown, TAuth> {
    mergeMetadata(target, {
      customMiddleware: [middleware],
    });
    return target;
  };
}
