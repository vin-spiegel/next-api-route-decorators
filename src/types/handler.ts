import type { NextResponse } from 'next/server';
import type { RequestContext } from './context';

export type ApiHandler<
  TBody = unknown,
  TResponse = unknown,
  TAuth extends boolean = false,
> = (
  context: RequestContext<TAuth>,
  body?: TBody,
) => Promise<NextResponse | TResponse>;

export type NextApiRouteHandler = (
  request: Request,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response>;

export type MiddlewareFunction<TAuth extends boolean = false> = (
  context: RequestContext<TAuth>,
) => Promise<RequestContext<TAuth> | Response>;
