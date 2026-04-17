import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface BreadcrumbItem {
  name: string;
  /** Absolute URL of the breadcrumb item. Optional for the current (last) page. */
  url?: string;
}

/**
 * Build a BreadcrumbList node. Positions are 1-indexed per the spec.
 * Items correspond to the path from site root to current page.
 */
export function breadcrumbs(items: BreadcrumbItem[]): JsonLdNode {
  return makeNode({
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  });
}
