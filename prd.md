# PRD: Next.js API Route Decorators Library

## 📋 **개요**

Next.js App Router를 위한 Express.js 스타일의 데코레이터 기반 API 프레임워크를 개발한다. TypeScript 데코레이터를 활용하여 인증, 검증, CORS 등의 미들웨어를 선언적으로 적용하고, OpenAPI 문서를 자동 생성하는 개발자 친화적인 라이브러리를 구축한다.

## 🎯 **목표**

### **Primary Goals**
- Next.js App Router용 선언적 API 개발 패러다임 제공
- TypeScript 데코레이터를 통한 직관적인 미들웨어 시스템 구현
- Zod 스키마 기반 자동 OpenAPI 문서 생성
- 기존 Next.js 패턴과의 완벽한 호환성 보장

## 👥 **Target Users**

### **Primary Users**
- **Next.js 개발자**: App Router 사용하는 풀스택/백엔드 개발자
- **스타트업 개발팀**: 빠른 API 개발이 필요한 팀
- **Enterprise 개발자**: 타입 안전성과 문서화가 중요한 환경

### **Use Cases**
1. **REST API 서버** 구축
2. **마이크로서비스** 개발
3. **API 문서 자동화** 필요한 프로젝트
4. **팀 간 API 계약** 관리

## 🚀 **핵심 기능**

### **1. 데코레이터 기반 미들웨어**
```typescript
@auth
@body(CreateChatDto)
@response(200, ChatResponseDto)
@response(401, UnauthorizedDto)
export async function POST({ request, user }, body) {
  // 타입 안전한 핸들러
}
```

### **2. 자동 타입 추론**
- 데코레이터에 따른 컨텍스트 타입 자동 변경
- Zod 스키마를 통한 request/response 타입 추론
- IDE 자동완성 및 타입 체크 지원

### **3. OpenAPI 자동 생성**
- 데코레이터 메타데이터에서 스펙 추출
- Swagger UI 자동 생성 (`/api-docs`)
- TypeScript 클라이언트 코드 생성 도구

### **4. 플러그인 시스템**
```typescript
// 커스텀 데코레이터 확장
@custom(myMiddleware)
@rateLimit({ window: '1m', max: 100 })
@cache({ ttl: 300 })
export async function GET() {}
```

## 🏗️ **기술 스펙**

### **Core Architecture**

#### **라이브러리 구조**
```
next-api-decorators/
├── src/
│   ├── decorators/
│   │   ├── auth.ts
│   │   ├── body.ts
│   │   ├── cors.ts
│   │   ├── rateLimit.ts
│   │   └── openapi.ts
│   ├── types/
│   ├── utils/
│   └── index.ts
├── examples/
│   ├── basic-chat/
│   └── e-commerce/
├── docs/
└── tests/
```

#### **Dependencies**
```json
{
  "dependencies": {
    "zod": "^3.22.0",
    "@asteasolutions/zod-to-openapi": "^7.0.0"
  },
  "peerDependencies": {
    "next": ">=15.0.0",
    "typescript": ">=5.0.0"
  }
}
```

### **Type System**
```typescript
interface RequestContext {
  request: NextRequest;
  user?: AuthenticatedUser;
  params?: Record<string, string>;
}

type ApiHandler<TBody = unknown, TResponse = unknown> = (
  context: RequestContext,
  body?: TBody
) => Promise<Response | TResponse>;

type DecoratorFunction = <T extends ApiHandler>(
  target: T
) => (...args: Parameters<T>) => Promise<Response>;
```

## 🧪 **테스트 전략**

### **테스트 피라미드**
```
    E2E (Playwright)
   ─────────────────
  Integration (Examples)
 ─────────────────────────
Unit (Jest + next-test-api-route-handler)
```

### **테스트 커버리지 목표**
- **Unit Tests**: 95%+ 코드 커버리지
- **Integration Tests**: 모든 데코레이터 조합
- **E2E Tests**: 주요 사용 시나리오

### **CI/CD Pipeline**
```yaml
name: Test & Release
on: [push, pull_request]
jobs:
  test:
    - Unit Tests (Jest)
    - Type Check (tsc)
    - Lint (ESLint)
    - Build Examples

  e2e:
    - Deploy Examples
    - Playwright Tests
    - OpenAPI Validation

  release:
    - Semantic Release
    - npm Publish
    - GitHub Release
```

## 📊 **성능 요구사항**

### **Runtime Performance**
- 데코레이터 오버헤드 < 1ms
- 메모리 사용량 증가 < 5MB
- 번들 크기 < 50KB (gzipped)

### **Developer Experience**
- TypeScript 컴파일 시간 영향 < 10%
- IDE 자동완성 응답시간 < 100ms
- Hot reload 영향 없음

## 🌟 **차별화 요소**

### **vs NestJS**
- ✅ Next.js 네이티브, 더 가벼움
- ✅ 제로 설정, 학습 곡선 낮음

### **vs tRPC**
- ✅ REST API 지원, OpenAPI 표준
- ✅ 기존 API와 호환 가능

### **vs Next REST Framework**
- ✅ 더 간단한 API, 데코레이터 기반
- ✅ 더 나은 타입 추론
