import type { ApiHandler } from '../types';
import { mergeMetadata } from '../core/metadata';
import { wrapHandler } from '../core/handler';

export function auth<TBody = unknown, TResponse = unknown>(
  target: ApiHandler<TBody, TResponse, false>,
): ApiHandler<TBody, TResponse, true> {
  mergeMetadata(target, { auth: true });

  const wrapped = wrapHandler(target as any);
  Object.setPrototypeOf(wrapped, target);

  return wrapped as any;
}
