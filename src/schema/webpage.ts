import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface WebPageInput {
  '@id'?: string;
  url: string;
  name: string;
  description?: string;
  inLanguage?: string;
  isPartOf?: JsonLdNode | string;
  primaryImageOfPage?: string | JsonLdNode;
  datePublished?: string;
  dateModified?: string;
  breadcrumb?: JsonLdNode | string;
  /** Override "@type" to `AboutPage`, `ContactPage`, `FAQPage`, etc. */
  type?: string;
}

export function webpage(input: WebPageInput): JsonLdNode {
  return makeNode({
    '@type': input.type ?? 'WebPage',
    '@id': input['@id'],
    url: input.url,
    name: input.name,
    description: input.description,
    inLanguage: input.inLanguage,
    isPartOf: input.isPartOf,
    primaryImageOfPage: input.primaryImageOfPage,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    breadcrumb: input.breadcrumb,
  });
}
