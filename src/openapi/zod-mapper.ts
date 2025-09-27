import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export function zodToOpenApiSchema(schema: z.ZodSchema): object {
  if ('_def' in schema && 'openapi' in (schema._def as any)) {
    return (schema._def as any).openapi;
  }

  return convertZodToOpenApi(schema);
}

function convertZodToOpenApi(schema: z.ZodSchema): object {
  const def = schema._def as any;
  const typeName = def.typeName;

  switch (typeName) {
    case 'ZodString':
      return { type: 'string' };
    case 'ZodNumber':
      return { type: 'number' };
    case 'ZodBoolean':
      return { type: 'boolean' };
    case 'ZodArray':
      return {
        type: 'array',
        items: convertZodToOpenApi((schema as z.ZodArray<any>)._def.type),
      };
    case 'ZodObject':
      return convertZodObjectToOpenApi(schema as z.ZodObject<any>);
    case 'ZodOptional':
      return convertZodToOpenApi((schema as z.ZodOptional<any>)._def.innerType);
    case 'ZodNullable':
      return {
        ...convertZodToOpenApi((schema as z.ZodNullable<any>)._def.innerType),
        nullable: true,
      };
    default:
      return { type: 'object' };
  }
}

function convertZodObjectToOpenApi(schema: z.ZodObject<any>): object {
  const shape = schema._def.shape();
  const properties: Record<string, object> = {};
  const required: string[] = [];

  Object.keys(shape).forEach(key => {
    const field = shape[key];
    properties[key] = convertZodToOpenApi(field);

    if (!(field instanceof z.ZodOptional)) {
      required.push(key);
    }
  });

  return {
    type: 'object',
    properties,
    ...(required.length > 0 && { required }),
  };
}
