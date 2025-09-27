# 설계 문서 (Design Document)

## 📐 시스템 아키텍처

### 핵심 설계 원칙

1. **타입 안전성 우선**: 모든 데코레이터는 TypeScript 타입을 정확하게 추론
2. **제로 런타임 오버헤드**: 메타데이터 저장 외 추가 비용 최소화
3. **Next.js 네이티브**: Next.js App Router 패턴과 완벽 호환
4. **확장 가능**: 커스텀 데코레이터 및 미들웨어 지원

### 레이어 구조

```
┌─────────────────────────────────┐
│   User API Routes (app/api)     │
├─────────────────────────────────┤
│   Decorators (@auth, @body)     │
├─────────────────────────────────┤
│   Core Handler Wrapper          │
├─────────────────────────────────┤
│   Metadata Store (WeakMap)      │
├─────────────────────────────────┤
│   Next.js Runtime               │
└─────────────────────────────────┘
```

## 🔄 데이터 플로우

### 1. 컴파일 타임
```
TypeScript Decorator
  ↓
Metadata Collection (WeakMap)
  ↓
Type Inference Enhancement
```

### 2. 런타임
```
NextRequest
  ↓
Handler Wrapper
  ↓
Middleware Chain Execution
  ↓
Body Validation (if @body)
  ↓
User Handler
  ↓
Response Transformation
  ↓
NextResponse
```

## 🎯 타입 시스템 설계

### Context 타입 변환

```typescript
// 1. 기본 컨텍스트
interface BaseRequestContext {
  request: NextRequest;
  params?: Record<string, string>;
}

// 2. @auth 적용 시 → user 추가
interface AuthenticatedContext extends BaseRequestContext {
  user: AuthenticatedUser;
}

// 3. 타입 가드를 통한 자동 추론
type RequestContext<TAuth extends boolean> = 
  TAuth extends true ? AuthenticatedContext : BaseRequestContext;
```

### 데코레이터 체이닝 타입

```typescript
// 체이닝 시 타입 변환 흐름
type Handler0 = (context: BaseRequestContext) => Promise<Response>;

type Handler1 = body(schema)(Handler0);
// → (context: BaseRequestContext, body: SchemaType) => Promise<Response>

type Handler2 = auth(Handler1);
// → (context: AuthenticatedContext, body: SchemaType) => Promise<Response>
```

## 🗂️ 메타데이터 관리

### WeakMap 기반 저장소

```typescript
const metadataStore = new WeakMap<Function, DecoratorMetadata>();

interface DecoratorMetadata {
  auth?: boolean;
  bodySchema?: ZodSchema;
  responses?: ResponseMetadata[];
  cors?: CorsOptions;
  customMiddleware?: MiddlewareFunction[];
  openapi?: OpenApiMetadata;
}
```

**장점**:
- ✅ 메모리 누수 방지 (가비지 컬렉션 가능)
- ✅ 함수별 격리된 메타데이터
- ✅ 빠른 조회 성능 (O(1))

## 📊 OpenAPI 생성 전략

### 1. 메타데이터 수집

```typescript
getAllMetadata() → Map<Function, DecoratorMetadata>
```

### 2. Zod → OpenAPI 변환

```typescript
zodToOpenApiSchema(zodSchema) → OpenAPISchema
```

### 3. 경로 및 메서드 추출

```typescript
// 함수 이름에서 HTTP 메서드 추출
POST → "post"
GET → "get"

// 파일 경로에서 라우트 경로 추출
app/api/chats/route.ts → "/api/chats"
```

## ⚡ 성능 최적화

### 1. 메타데이터 캐싱
- WeakMap을 통한 O(1) 조회
- 불필요한 재계산 방지

### 2. 조건부 파싱
```typescript
if (request.method !== 'GET' && metadata.bodySchema) {
  // GET 요청은 body 파싱 스킵
  body = await validateBody(request);
}
```

### 3. 레이지 로딩
- OpenAPI 스펙은 요청 시에만 생성
- 미사용 데코레이터는 로드하지 않음

## 🔒 보안 고려사항

### 1. 입력 검증
- Zod를 통한 엄격한 스키마 검증
- 타입 불일치 시 400 에러 반환

### 2. 에러 처리
```typescript
try {
  return await handler(context, body);
} catch (error) {
  // 상세 에러는 로그로만, 사용자에게는 일반 메시지
  console.error('Handler error:', error);
  return createErrorResponse('Internal server error', 500);
}
```

### 3. CORS 설정
- 기본값: 비활성화
- 명시적 설정 필요

## 🧪 테스트 전략

### 테스트 레벨

1. **Unit Tests (Jest)**
   - 개별 데코레이터 동작
   - 타입 변환 검증
   - 메타데이터 저장/조회

2. **Integration Tests**
   - 데코레이터 조합
   - 실제 Next.js 라우트 핸들러

3. **E2E Tests (Playwright)**
   - 전체 요청/응답 플로우
   - OpenAPI 스펙 검증

## 🚀 확장성 설계

### 커스텀 데코레이터 추가

```typescript
export function myCustom(options: MyOptions) {
  return function <TAuth extends boolean>(
    target: ApiHandler<unknown, unknown, TAuth>
  ) {
    mergeMetadata(target, {
      customMiddleware: [myMiddleware(options)],
    });
    return target;
  };
}
```

### 플러그인 시스템

```typescript
// 향후 확장 예정
registerPlugin({
  name: 'rate-limit',
  decorator: rateLimit,
  middleware: rateLimitMiddleware,
});
```

## 📈 향후 개선 방향

1. **자동 라우트 탐색**: 파일 시스템 기반 라우트 자동 등록
2. **클라이언트 생성**: OpenAPI → TypeScript 클라이언트 자동 생성
3. **성능 모니터링**: 데코레이터별 실행 시간 측정
4. **캐싱 레이어**: Redis 기반 응답 캐싱