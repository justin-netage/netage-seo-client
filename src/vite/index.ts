import type { Plugin, ResolvedConfig } from 'vite';
import type { SeoConfig } from '../types.js';
import { renderSeoHtml } from '../render.js';
import { buildSitemap, type SitemapEntry } from '../sitemap.js';
import { buildRobots, type RobotsOptions } from '../robots.js';
import { resolveTitle } from '../meta.js';

const INJECT_MARKER = '<!-- @justin-netage/netage-seo-client -->';

export interface SeoVitePluginOptions {
  /** Site-wide SEO defaults — applied to every route unless overridden. */
  default?: SeoConfig;
  /**
   * Emit a `sitemap.xml` at the build output root. Omit `entries` to use
   * an empty sitemap; you'll typically populate this at build time from
   * your routing config.
   */
  sitemap?: {
    baseUrl: string;
    entries: SitemapEntry[];
    /** Output filename (default `sitemap.xml`). */
    filename?: string;
  };
  /**
   * Emit a `robots.txt` at the build output root.
   */
  robots?: RobotsOptions & {
    /** Output filename (default `robots.txt`). */
    filename?: string;
    /**
     * If true and `sitemap` is configured, automatically append a
     * `Sitemap:` line pointing at the generated sitemap. Default true.
     */
    includeSitemap?: boolean;
  };
  /**
   * Inject a `<!-- @justin-netage/netage-seo-client -->` marker in `index.html` where
   * the SEO tags land. Default: inject right before `</head>`.
   */
  marker?: boolean;
}

function injectIntoHead(html: string, snippet: string): string {
  // 1. If the user placed our marker, use it. 2. Otherwise, inject
  // before </head>. 3. Otherwise, prepend (pathological case).
  if (html.includes(INJECT_MARKER)) {
    return html.replace(INJECT_MARKER, `${INJECT_MARKER}\n${snippet}`);
  }
  if (/<\/head\s*>/i.test(html)) {
    return html.replace(/<\/head\s*>/i, `${snippet}\n  </head>`);
  }
  return `${snippet}\n${html}`;
}

function stripExistingTitle(html: string, newTitle: string): string {
  // If the user hard-coded a <title> in index.html and we're also
  // supplying one, the browser picks the FIRST — so drop theirs so ours
  // wins deterministically.
  if (!newTitle) return html;
  return html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, '');
}

/**
 * Vite plugin: injects site-wide SEO tags into `index.html` at build
 * time, and emits `sitemap.xml` / `robots.txt` when configured.
 */
export function seoPlugin(options: SeoVitePluginOptions = {}): Plugin {
  let resolved: ResolvedConfig | undefined;
  const defaultConfig = options.default ?? {};

  return {
    name: '@justin-netage/netage-seo-client',
    enforce: 'pre',
    configResolved(config) {
      resolved = config;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const title = resolveTitle(defaultConfig);
        const snippet = renderSeoHtml(defaultConfig);
        if (!snippet) return html;
        const stripped = title ? stripExistingTitle(html, title) : html;
        return injectIntoHead(stripped, snippet);
      },
    },
    generateBundle() {
      if (options.sitemap) {
        const filename = options.sitemap.filename ?? 'sitemap.xml';
        const xml = buildSitemap({
          baseUrl: options.sitemap.baseUrl,
          entries: options.sitemap.entries,
        });
        this.emitFile({ type: 'asset', fileName: filename, source: xml });
      }

      if (options.robots) {
        const filename = options.robots.filename ?? 'robots.txt';
        const sitemapUrl = options.robots.includeSitemap !== false && options.sitemap
          ? [
              new URL(
                options.sitemap.filename ?? 'sitemap.xml',
                options.sitemap.baseUrl,
              ).toString(),
            ]
          : options.robots.sitemaps;
        const txt = buildRobots({
          groups: options.robots.groups,
          host: options.robots.host,
          sitemaps: sitemapUrl,
        });
        this.emitFile({ type: 'asset', fileName: filename, source: txt });
      }

      // Silence "unused variable" when the plugin is type-checked in
      // isolation. `resolved` is kept around for future use (e.g.
      // respecting `base` when resolving asset URLs).
      void resolved;
    },
  };
}

export type { SeoConfig } from '../types.js';
export default seoPlugin;
