import type {
  MetaTag,
  LinkTag,
  Icon,
  RobotsDirective,
  OpenGraph,
  Twitter,
  SeoConfig,
} from './types.js';
import { attr, escapeHtml, escapeScript, pruneUndefined, resolveUrl } from './html.js';

function robotsToString(value: string | RobotsDirective | undefined): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'string') return value;
  const parts: string[] = [];
  if (value.index === false) parts.push('noindex');
  else if (value.index === true) parts.push('index');
  if (value.follow === false) parts.push('nofollow');
  else if (value.follow === true) parts.push('follow');
  if (value.noarchive) parts.push('noarchive');
  if (value.nosnippet) parts.push('nosnippet');
  if (value.noimageindex) parts.push('noimageindex');
  if (value.notranslate) parts.push('notranslate');
  if (typeof value.maxSnippet === 'number') parts.push(`max-snippet:${value.maxSnippet}`);
  if (value.maxImagePreview) parts.push(`max-image-preview:${value.maxImagePreview}`);
  if (typeof value.maxVideoPreview === 'number') parts.push(`max-video-preview:${value.maxVideoPreview}`);
  return parts.length ? parts.join(', ') : undefined;
}

/**
 * Resolve the final page title from config — handling titleTemplate and
 * defaultTitle so callers don't have to.
 */
export function resolveTitle(config: SeoConfig): string | undefined {
  const raw = config.title ?? config.defaultTitle;
  if (!raw) return undefined;
  if (config.titleTemplate && config.title) {
    return config.titleTemplate.replace('%s', config.title);
  }
  return raw;
}

/** Expand OpenGraph config into a flat list of {property, content} meta tags. */
export function openGraphMeta(og: OpenGraph | undefined, baseUrl?: string): MetaTag[] {
  if (!og) return [];
  const out: MetaTag[] = [];
  const push = (property: string, content: string | number | undefined | null) => {
    if (content === undefined || content === null || content === '') return;
    out.push({ property, content: String(content) });
  };

  push('og:title', og.title);
  push('og:description', og.description);
  push('og:url', resolveUrl(og.url, baseUrl));
  push('og:type', og.type);
  push('og:site_name', og.siteName);
  push('og:locale', og.locale);
  og.localeAlternate?.forEach((l) => push('og:locale:alternate', l));
  push('og:determiner', og.determiner);

  og.images?.forEach((img) => {
    push('og:image', resolveUrl(img.url, baseUrl));
    push('og:image:secure_url', resolveUrl(img.secureUrl, baseUrl));
    push('og:image:type', img.type);
    push('og:image:width', img.width);
    push('og:image:height', img.height);
    push('og:image:alt', img.alt);
  });

  og.videos?.forEach((video) => {
    push('og:video', resolveUrl(video.url, baseUrl));
    push('og:video:secure_url', resolveUrl(video.secureUrl, baseUrl));
    push('og:video:type', video.type);
    push('og:video:width', video.width);
    push('og:video:height', video.height);
  });

  if (og.article) {
    push('article:published_time', og.article.publishedTime);
    push('article:modified_time', og.article.modifiedTime);
    push('article:expiration_time', og.article.expirationTime);
    push('article:section', og.article.section);
    og.article.authors?.forEach((a) => push('article:author', a));
    og.article.tags?.forEach((t) => push('article:tag', t));
  }

  if (og.profile) {
    push('profile:first_name', og.profile.firstName);
    push('profile:last_name', og.profile.lastName);
    push('profile:username', og.profile.username);
    push('profile:gender', og.profile.gender);
  }

  return out;
}

export function twitterMeta(tw: Twitter | undefined): MetaTag[] {
  if (!tw) return [];
  const out: MetaTag[] = [];
  const push = (name: string, content: string | undefined) => {
    if (!content) return;
    out.push({ name, content });
  };
  push('twitter:card', tw.card);
  push('twitter:site', tw.site);
  push('twitter:site:id', tw.siteId);
  push('twitter:creator', tw.creator);
  push('twitter:creator:id', tw.creatorId);
  push('twitter:title', tw.title);
  push('twitter:description', tw.description);
  push('twitter:image', tw.image);
  push('twitter:image:alt', tw.imageAlt);
  return out;
}

export function renderMetaTag(tag: MetaTag): string {
  if (tag.charset) return `<meta charset="${escapeHtml(tag.charset)}">`;
  const parts = [
    attr('name', tag.name),
    attr('property', tag.property),
    attr('http-equiv', tag.httpEquiv),
    attr('itemprop', tag.itemprop),
    attr('content', tag.content ?? ''),
  ].join('');
  return `<meta${parts}>`;
}

export function renderLinkTag(tag: LinkTag): string {
  const parts = [
    attr('rel', tag.rel),
    attr('href', tag.href),
    attr('hreflang', tag.hreflang),
    attr('type', tag.type),
    attr('sizes', tag.sizes),
    attr('media', tag.media),
    attr('as', tag.as),
    attr('crossorigin', tag.crossorigin),
    attr('color', tag.color),
  ].join('');
  return `<link${parts}>`;
}

export function iconLinks(icons: Icon[] | undefined): LinkTag[] {
  if (!icons) return [];
  return icons.map((i) => ({
    rel: i.rel ?? 'icon',
    href: i.href,
    sizes: i.sizes,
    type: i.type,
    color: i.color,
  }));
}

/**
 * Expand a SeoConfig into the flat set of `<meta>` tags we'll render.
 * Order is deliberate: charset first, then viewport, then everything else,
 * so the document head is valid even if parsing is interrupted.
 */
export function collectMetaTags(config: SeoConfig): MetaTag[] {
  const out: MetaTag[] = [];
  out.push({ charset: config.charset ?? 'utf-8' });
  out.push({
    name: 'viewport',
    content: config.viewport ?? 'width=device-width, initial-scale=1',
  });

  if (config.description) out.push({ name: 'description', content: config.description });
  if (config.keywords?.length) out.push({ name: 'keywords', content: config.keywords.join(', ') });
  if (config.author) out.push({ name: 'author', content: config.author });
  if (config.publisher) out.push({ name: 'publisher', content: config.publisher });
  const robots = robotsToString(config.robots);
  if (robots) out.push({ name: 'robots', content: robots });
  const googlebot = robotsToString(config.googlebot);
  if (googlebot) out.push({ name: 'googlebot', content: googlebot });
  if (config.themeColor) out.push({ name: 'theme-color', content: config.themeColor });

  out.push(...openGraphMeta(config.openGraph, config.baseUrl));
  out.push(...twitterMeta(config.twitter));

  if (config.meta?.length) out.push(...config.meta);
  return out;
}

export function collectLinkTags(config: SeoConfig): LinkTag[] {
  const out: LinkTag[] = [];
  const canonical = resolveUrl(config.canonical, config.baseUrl);
  if (canonical) out.push({ rel: 'canonical', href: canonical });

  config.hreflang?.forEach((h) => {
    out.push({
      rel: 'alternate',
      hreflang: h.lang,
      href: resolveUrl(h.href, config.baseUrl) ?? h.href,
    });
  });

  if (config.prevHref) out.push({ rel: 'prev', href: resolveUrl(config.prevHref, config.baseUrl) ?? config.prevHref });
  if (config.nextHref) out.push({ rel: 'next', href: resolveUrl(config.nextHref, config.baseUrl) ?? config.nextHref });

  out.push(...iconLinks(config.icons));
  if (config.link?.length) out.push(...config.link);
  return out;
}

export function renderJsonLd(config: SeoConfig): string[] {
  if (!config.jsonLd) return [];
  const nodes = Array.isArray(config.jsonLd) ? config.jsonLd : [config.jsonLd];
  return nodes
    .map((node) => pruneUndefined(node))
    .filter((node) => node && Object.keys(node).length > 0)
    .map((node) => {
      // @context defaults to schema.org for convenience.
      const withContext = node['@context'] ? node : { '@context': 'https://schema.org', ...node };
      const json = JSON.stringify(withContext);
      return `<script type="application/ld+json">${escapeScript(json)}</script>`;
    });
}
