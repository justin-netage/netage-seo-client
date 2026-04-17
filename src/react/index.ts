export { useSeo } from './useSeo.js';
export { Seo } from './Seo.js';
export type { SeoProps } from './Seo.js';

// Re-export core types + builders so consumers don't need a second import.
export type {
  SeoConfig,
  OpenGraph,
  Twitter,
  JsonLdNode,
  MetaTag,
  LinkTag,
  Icon,
  Hreflang,
} from '../types.js';
export { mergeSeo } from '../render.js';
export * from '../schema/index.js';
