import type { OpenApiSpec, DecoratorMetadata } from '../types';
import { getAllMetadata } from '../core/metadata';
import { zodToOpenApiSchema } from './zod-mapper';

export interface GeneratorOptions {
  title: string;
  version: string;
  description?: string;
  servers?: Array<{ url: string; description?: string }>;
}

export function generateOpenApiSpec(options: GeneratorOptions): OpenApiSpec {
  const spec: OpenApiSpec = {
    openapi: '3.0.0',
    info: {
      title: options.title,
      version: options.version,
      description: options.description,
    },
    paths: {},
  };

  if (options.servers) {
    spec.servers = options.servers;
  }

  const metadata = getAllMetadata();

  metadata.forEach((meta: DecoratorMetadata, handler: Function) => {
    const routePath = extractRoutePath(handler);
    const method = extractHttpMethod(handler.name);

    if (!routePath || !method) return;

    if (!spec.paths[routePath]) {
      spec.paths[routePath] = {};
    }

    const httpMethod = method.toLowerCase() as 'get' | 'post' | 'put' | 'delete' | 'patch';
    spec.paths[routePath][httpMethod] = generateOperation(meta);
  });

  return spec;
}

function extractRoutePath(_handler: Function): string | null {
  return null;
}

function extractHttpMethod(handlerName: string): string | null {
  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
  return methods.find(m => handlerName.toUpperCase().includes(m)) || null;
}

function generateOperation(metadata: DecoratorMetadata): any {
  const operation: any = {
    responses: {},
  };

  if (metadata.openapi?.summary) {
    operation.summary = metadata.openapi.summary;
  }

  if (metadata.openapi?.description) {
    operation.description = metadata.openapi.description;
  }

  if (metadata.openapi?.tags) {
    operation.tags = metadata.openapi.tags;
  }

  if (metadata.openapi?.operationId) {
    operation.operationId = metadata.openapi.operationId;
  }

  if (metadata.bodySchema) {
    operation.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: zodToOpenApiSchema(metadata.bodySchema),
        },
      },
    };
  }

  if (metadata.responses && metadata.responses.length > 0) {
    metadata.responses.forEach(res => {
      operation.responses[res.status] = {
        description: res.description || `Response ${res.status}`,
        content: {
          'application/json': {
            schema: zodToOpenApiSchema(res.schema),
          },
        },
      };
    });
  } else {
    operation.responses['200'] = {
      description: 'Success',
    };
  }

  if (metadata.auth) {
    operation.security = [{ bearerAuth: [] }];
  }

  return operation;
}
