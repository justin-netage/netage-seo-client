export type {
  SeoConfig,
  OpenGraph,
  OpenGraphImage,
  OpenGraphArticle,
  OpenGraphProfile,
  OpenGraphVideo,
  Twitter,
  MetaTag,
  LinkTag,
  Icon,
  Hreflang,
  RobotsDirective,
  JsonLdNode,
  JsonLdValue,
} from './types.js';

export { renderSeoHtml, mergeSeo } from './render.js';
export type { RenderOptions } from './render.js';

export { applySeo } from './runtime.js';

export {
  collectMetaTags,
  collectLinkTags,
  openGraphMeta,
  twitterMeta,
  renderMetaTag,
  renderLinkTag,
  renderJsonLd,
  resolveTitle,
} from './meta.js';

export { buildSitemap, buildSitemapIndex } from './sitemap.js';
export type {
  SitemapEntry,
  SitemapOptions,
  SitemapImage,
  SitemapIndexEntry,
  ChangeFreq,
} from './sitemap.js';

export { buildRobots } from './robots.js';
export type { RobotsOptions, RobotsGroup } from './robots.js';

// Re-export every schema builder from the top-level so
// `import { organization } from '@justin-netage/netage-seo-client'` works.
export * from './schema/index.js';
