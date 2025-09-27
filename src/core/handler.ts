import { NextRequest, NextResponse } from 'next/server';
import type { ApiHandler, RequestContext } from '../types';
import { getMetadata } from './metadata';
import { validateBody } from '../utils/validation';
import { createErrorResponse } from '../utils/response';

export function wrapHandler<TAuth extends boolean = false>(
  handler: ApiHandler<any, any, TAuth>,
): (
  request: NextRequest,
  context: { params: Promise<Record<string, string>> },
) => Promise<Response> {
  return async (
    request: NextRequest,
    routeContext: { params: Promise<Record<string, string>> },
  ) => {
    try {
      const metadata = getMetadata(handler);
      const params = await routeContext.params;

      let requestContext: RequestContext<TAuth> = {
        request,
        params,
      } as RequestContext<TAuth>;

      if (metadata.customMiddleware) {
        for (const middleware of metadata.customMiddleware) {
          const result = await middleware(requestContext as any);
          if (result instanceof Response) {
            return result;
          }
          requestContext = result as RequestContext<TAuth>;
        }
      }

      if (metadata.cors) {
        if (request.method === 'OPTIONS') {
          return handleCorsPreFlight(metadata.cors);
        }
      }

      let body: any = undefined;
      if (metadata.bodySchema && request.method !== 'GET') {
        try {
          const rawBody = await request.json();
          body = validateBody(rawBody, metadata.bodySchema);
        } catch (error) {
          return createErrorResponse(
            'Invalid request body',
            400,
            error instanceof Error ? error.message : 'Validation failed',
          );
        }
      }

      const result = await handler(requestContext, body);

      let response: Response;
      if (result instanceof NextResponse || result instanceof Response) {
        response = result;
      } else {
        response = NextResponse.json(result);
      }

      if (metadata.cors) {
        applyCorsHeaders(response, metadata.cors);
      }

      return response;
    } catch (error) {
      console.error('Handler error:', error);
      return createErrorResponse(
        'Internal server error',
        500,
        error instanceof Error ? error.message : 'Unknown error',
      );
    }
  };
}

function handleCorsPreFlight(cors: any): Response {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': Array.isArray(cors.origin) ? cors.origin[0] : cors.origin || '*',
    'Access-Control-Allow-Methods':
      cors.methods?.join(', ') || 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers':
      cors.allowedHeaders?.join(', ') || 'Content-Type, Authorization',
  };

  if (cors.credentials) {
    headers['Access-Control-Allow-Credentials'] = 'true';
  }

  return new Response(null, { status: 204, headers });
}

function applyCorsHeaders(response: Response, cors: any): void {
  response.headers.set(
    'Access-Control-Allow-Origin',
    Array.isArray(cors.origin) ? cors.origin[0] : cors.origin || '*',
  );

  if (cors.credentials) {
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }
}
