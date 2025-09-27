# Next.js API Route Decorators

TypeScript decorators for Next.js App Router API routes with automatic OpenAPI generation.

## ✨ Features

- 🎯 **Declarative API Development**: Express.js-style decorators for Next.js 15+
- 🔒 **Type-Safe**: Full TypeScript support with automatic type inference
- 📝 **Auto Documentation**: Generate OpenAPI 3.0 specs from decorators
- ✅ **Validation**: Built-in Zod schema validation
- 🔌 **Extensible**: Custom middleware support

## 📦 Installation

```bash
npm install next-api-decorators zod
# or
yarn add next-api-decorators zod
# or
pnpm add next-api-decorators zod
```

## 🚀 Quick Start

### 1. Enable TypeScript Decorators

Update your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

### 2. Create Your First API Route

```typescript
// app/api/chats/route.ts
import { auth, body, response } from 'next-api-decorators';
import { z } from 'zod';

const CreateChatDto = z.object({
  message: z.string().min(1).max(500),
  userId: z.string().uuid(),
});

const ChatResponseDto = z.object({
  id: z.string().uuid(),
  message: z.string(),
  createdAt: z.string().datetime(),
});

export const POST = auth(
  body(CreateChatDto)(
    response(200, ChatResponseDto)(
      async ({ request, user }, body) => {
        // Type-safe handler with auto-completion
        const chat = await createChat({
          message: body.message,
          userId: user.id,
        });
        
        return { 
          id: chat.id, 
          message: chat.message,
          createdAt: chat.createdAt.toISOString(),
        };
      }
    )
  )
);
```

## 📖 API Reference

### Core Decorators

#### `@auth`

Requires authentication. Adds `user` to the context.

```typescript
export const GET = auth(async ({ user }) => {
  return { userId: user.id };
});
```

#### `@body(schema)`

Validates request body against Zod schema.

```typescript
const UserSchema = z.object({ name: z.string() });

export const POST = body(UserSchema)(async (context, body) => {
  return { name: body.name }; // Type-safe
});
```

#### `@response(status, schema)`

Documents response schema for OpenAPI.

```typescript
const SuccessSchema = z.object({ success: z.boolean() });

export const GET = response(200, SuccessSchema)(async () => {
  return { success: true };
});
```

#### `@cors(options)`

Configures CORS headers.

```typescript
export const GET = cors({ 
  origin: 'https://example.com',
  methods: ['GET', 'POST'],
})(async () => {
  return { data: 'ok' };
});
```

#### `@custom(middleware)`

Adds custom middleware.

```typescript
const rateLimitMiddleware = async (context) => {
  // Check rate limit
  return context;
};

export const GET = custom(rateLimitMiddleware)(async () => {
  return { data: 'ok' };
});
```

## 🏗️ Architecture

```
next-api-decorators/
├── src/
│   ├── decorators/     # Decorator implementations
│   ├── types/          # TypeScript types
│   ├── core/           # Core handler logic
│   ├── openapi/        # OpenAPI generation
│   └── utils/          # Utilities
```

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

## 🔗 Links

- [Documentation](https://docs.example.com)
- [Examples](./examples)
- [Changelog](CHANGELOG.md)