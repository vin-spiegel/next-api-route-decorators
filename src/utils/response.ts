import { NextResponse } from 'next/server';

export function createErrorResponse(
  message: string,
  status: number,
  detail?: string,
): NextResponse {
  return NextResponse.json(
    {
      error: message,
      detail,
      status,
    },
    { status },
  );
}

export function createSuccessResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json(data, { status });
}
