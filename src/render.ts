import type { SeoConfig } from './types.js';
import {
  collectLinkTags,
  collectMetaTags,
  renderJsonLd,
  renderLinkTag,
  renderMetaTag,
  resolveTitle,
} from './meta.js';
import { escapeHtml } from './html.js';

export interface RenderOptions {
  /** Indent for readable output; defaults to two spaces. Use `""` for minified. */
  indent?: string;
}

/**
 * Serialize a SeoConfig to an HTML fragment suitable for `<head>`.
 * Used by the Vite plugin's HTML transform and by the SSR `renderToString`
 * helpers that framework adapters call.
 */
export function renderSeoHtml(config: SeoConfig, options: RenderOptions = {}): string {
  const indent = options.indent ?? '  ';
  const lines: string[] = [];

  const title = resolveTitle(config);
  if (title) lines.push(`<title>${escapeHtml(title)}</title>`);

  for (const tag of collectMetaTags(config)) lines.push(renderMetaTag(tag));
  for (const tag of collectLinkTags(config)) lines.push(renderLinkTag(tag));
  for (const block of renderJsonLd(config)) lines.push(block);

  if (!lines.length) return '';
  return lines.map((line) => `${indent}${line}`).join('\n');
}

/**
 * Shallow-merge two SeoConfigs — later values win. Arrays are REPLACED,
 * not concatenated: if you want to extend `meta` or `jsonLd`, spread them
 * yourself. This keeps the rule predictable for route-level overrides.
 */
export function mergeSeo(base: SeoConfig | undefined, override: SeoConfig | undefined): SeoConfig {
  if (!base) return { ...(override ?? {}) };
  if (!override) return { ...base };
  return {
    ...base,
    ...override,
    openGraph: override.openGraph || base.openGraph
      ? { ...(base.openGraph ?? {}), ...(override.openGraph ?? {}) }
      : undefined,
    twitter: override.twitter || base.twitter
      ? { ...(base.twitter ?? {}), ...(override.twitter ?? {}) }
      : undefined,
  };
}
