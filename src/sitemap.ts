import { escapeHtml, resolveUrl } from './html.js';

export type ChangeFreq =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
  geoLocation?: string;
  license?: string;
}

export interface SitemapEntry {
  /** Absolute or relative URL. Relative values are resolved against `baseUrl`. */
  loc: string;
  lastmod?: string | Date;
  changefreq?: ChangeFreq;
  priority?: number;
  images?: SitemapImage[];
  /** Alternate-language URLs — renders `<xhtml:link rel="alternate">`. */
  alternates?: Array<{ hreflang: string; href: string }>;
}

export interface SitemapOptions {
  baseUrl: string;
  entries: SitemapEntry[];
  pretty?: boolean;
}

function formatLastmod(value: string | Date | undefined): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  return value;
}

/**
 * Build a sitemap.xml string from a list of entries.
 * Supports <image:image> and <xhtml:link hreflang> extensions.
 */
export function buildSitemap(options: SitemapOptions): string {
  const { baseUrl, entries, pretty = true } = options;
  const nl = pretty ? '\n' : '';
  const indent = pretty ? '  ' : '';

  const hasImages = entries.some((e) => e.images?.length);
  const hasAlternates = entries.some((e) => e.alternates?.length);

  const namespaces = [
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    hasImages ? 'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : null,
    hasAlternates ? 'xmlns:xhtml="http://www.w3.org/1999/xhtml"' : null,
  ]
    .filter(Boolean)
    .join(' ');

  const body = entries
    .map((entry) => {
      const loc = resolveUrl(entry.loc, baseUrl) ?? entry.loc;
      const parts: string[] = [];
      parts.push(`${indent}<url>`);
      parts.push(`${indent}${indent}<loc>${escapeHtml(loc)}</loc>`);
      const lastmod = formatLastmod(entry.lastmod);
      if (lastmod) parts.push(`${indent}${indent}<lastmod>${escapeHtml(lastmod)}</lastmod>`);
      if (entry.changefreq) parts.push(`${indent}${indent}<changefreq>${entry.changefreq}</changefreq>`);
      if (typeof entry.priority === 'number') {
        parts.push(`${indent}${indent}<priority>${entry.priority.toFixed(1)}</priority>`);
      }
      entry.alternates?.forEach((alt) => {
        const altHref = resolveUrl(alt.href, baseUrl) ?? alt.href;
        parts.push(
          `${indent}${indent}<xhtml:link rel="alternate" hreflang="${escapeHtml(
            alt.hreflang,
          )}" href="${escapeHtml(altHref)}" />`,
        );
      });
      entry.images?.forEach((img) => {
        parts.push(`${indent}${indent}<image:image>`);
        parts.push(`${indent}${indent}${indent}<image:loc>${escapeHtml(resolveUrl(img.loc, baseUrl) ?? img.loc)}</image:loc>`);
        if (img.title) parts.push(`${indent}${indent}${indent}<image:title>${escapeHtml(img.title)}</image:title>`);
        if (img.caption) parts.push(`${indent}${indent}${indent}<image:caption>${escapeHtml(img.caption)}</image:caption>`);
        if (img.geoLocation) parts.push(`${indent}${indent}${indent}<image:geo_location>${escapeHtml(img.geoLocation)}</image:geo_location>`);
        if (img.license) parts.push(`${indent}${indent}${indent}<image:license>${escapeHtml(img.license)}</image:license>`);
        parts.push(`${indent}${indent}</image:image>`);
      });
      parts.push(`${indent}</url>`);
      return parts.join(nl);
    })
    .join(nl);

  return `<?xml version="1.0" encoding="UTF-8"?>${nl}<urlset ${namespaces}>${nl}${body}${nl}</urlset>${nl}`;
}

export interface SitemapIndexEntry {
  loc: string;
  lastmod?: string | Date;
}

export function buildSitemapIndex(baseUrl: string, sitemaps: SitemapIndexEntry[], pretty = true): string {
  const nl = pretty ? '\n' : '';
  const indent = pretty ? '  ' : '';
  const body = sitemaps
    .map((s) => {
      const loc = resolveUrl(s.loc, baseUrl) ?? s.loc;
      const lastmod = formatLastmod(s.lastmod);
      const parts = [
        `${indent}<sitemap>`,
        `${indent}${indent}<loc>${escapeHtml(loc)}</loc>`,
      ];
      if (lastmod) parts.push(`${indent}${indent}<lastmod>${escapeHtml(lastmod)}</lastmod>`);
      parts.push(`${indent}</sitemap>`);
      return parts.join(nl);
    })
    .join(nl);
  return `<?xml version="1.0" encoding="UTF-8"?>${nl}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${nl}${body}${nl}</sitemapindex>${nl}`;
}
