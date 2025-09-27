import type { DecoratorMetadata } from '../types';

const metadataStore = new WeakMap<Function, DecoratorMetadata>();

export function getMetadata(target: Function): DecoratorMetadata {
  if (!metadataStore.has(target)) {
    metadataStore.set(target, {});
  }
  return metadataStore.get(target)!;
}

export function setMetadata(target: Function, metadata: Partial<DecoratorMetadata>): void {
  const current = getMetadata(target);
  metadataStore.set(target, { ...current, ...metadata });
}

export function mergeMetadata(target: Function, metadata: Partial<DecoratorMetadata>): void {
  const current = getMetadata(target);

  const merged: DecoratorMetadata = { ...current };

  if (metadata.responses) {
    merged.responses = [...(current.responses || []), ...metadata.responses];
  }

  if (metadata.customMiddleware) {
    merged.customMiddleware = [...(current.customMiddleware || []), ...metadata.customMiddleware];
  }

  Object.keys(metadata).forEach(key => {
    if (key !== 'responses' && key !== 'customMiddleware') {
      (merged as any)[key] = (metadata as any)[key];
    }
  });

  metadataStore.set(target, merged);
}

export function getAllMetadata(): Map<Function, DecoratorMetadata> {
  return new Map(metadataStore as any);
}
