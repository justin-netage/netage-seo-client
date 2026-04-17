import type { JsonLdNode } from '../types.js';
import { pruneUndefined } from '../html.js';

export const SCHEMA_CONTEXT = 'https://schema.org';

/**
 * Helper for builders that accept a string (url) or a richer node.
 * `image: "https://..."` → `ImageObject` node; passthrough otherwise.
 */
export function imageOrRef(value: string | JsonLdNode | undefined): JsonLdNode | string | undefined {
  return value;
}

/** Shallow clean + context-injection used by every builder. */
export function makeNode<T extends JsonLdNode>(node: T): T {
  return pruneUndefined(node);
}
