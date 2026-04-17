import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface WebSiteInput {
  '@id'?: string;
  name: string;
  url: string;
  description?: string;
  inLanguage?: string;
  publisher?: JsonLdNode | string;
  /**
   * Query template for the sitelinks searchbox. `{search_term_string}` is
   * the placeholder Google requires — keep the literal in the template.
   * e.g. `https://example.com/search?q={search_term_string}`
   */
  searchUrl?: string;
}

/**
 * Build a WebSite JSON-LD node. Pair this with an Organization node on
 * the homepage to unlock the sitelinks searchbox in Google results.
 */
export function website(input: WebSiteInput): JsonLdNode {
  const potentialAction: JsonLdNode | undefined = input.searchUrl
    ? {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: input.searchUrl,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        'query-input': 'required name=search_term_string' as any,
      }
    : undefined;

  return makeNode({
    '@type': 'WebSite',
    '@id': input['@id'],
    name: input.name,
    url: input.url,
    description: input.description,
    inLanguage: input.inLanguage,
    publisher: input.publisher,
    potentialAction,
  });
}
