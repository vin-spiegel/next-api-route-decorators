import type { NextRequest } from 'next/server';

export interface BaseRequestContext {
  request: NextRequest;
  params?: Record<string, string>;
}

export interface AuthenticatedContext extends BaseRequestContext {
  user: AuthenticatedUser;
}

export interface AuthenticatedUser {
  id: string;
  email?: string;
  roles?: string[];
  [key: string]: unknown;
}

export type RequestContext<TAuth extends boolean = false> = TAuth extends true
  ? AuthenticatedContext
  : BaseRequestContext;
