import type { SeoConfig } from './types.js';
import {
  collectLinkTags,
  collectMetaTags,
  renderJsonLd,
  resolveTitle,
} from './meta.js';
import { resolveUrl } from './html.js';

/**
 * Marker attribute so we only touch tags this library owns. Anything the
 * user hand-authored in `index.html` stays untouched across updates.
 */
const OWNED = 'data-nseo';

function setOwnedAttr(el: Element): void {
  el.setAttribute(OWNED, '');
}

function removeOwned(doc: Document, selector: string): void {
  doc.head.querySelectorAll(`${selector}[${OWNED}]`).forEach((el) => el.remove());
}

function upsertMeta(
  doc: Document,
  selector: string,
  attrs: Record<string, string>,
): void {
  let el = doc.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = doc.createElement('meta');
    setOwnedAttr(el);
    doc.head.appendChild(el);
  } else if (!el.hasAttribute(OWNED)) {
    // Respect hand-authored tags: if the page already declared this meta,
    // don't mark it as ours (we still update content so the UI reflects
    // the new value, but it won't be removed on next applySeo).
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
}

/**
 * Apply an SeoConfig to the live document. Safe to call on every route
 * change — existing owned tags are reconciled, hand-authored tags are left
 * alone. Returns a dispose() that removes everything this call added.
 */
export function applySeo(config: SeoConfig, doc: Document = document): () => void {
  const title = resolveTitle(config);
  const prevTitle = doc.title;
  if (title !== undefined) doc.title = title;

  if (config.lang) {
    doc.documentElement.setAttribute('lang', config.lang);
  }

  // Replace all owned tags. We can't reconcile name-by-name cheaply because
  // e.g. Open Graph `article:tag` can have many values with the same name.
  removeOwned(doc, 'meta');
  removeOwned(doc, 'link');
  removeOwned(doc, 'script[type="application/ld+json"]');

  for (const tag of collectMetaTags(config)) {
    const el = doc.createElement('meta');
    setOwnedAttr(el);
    if (tag.charset) el.setAttribute('charset', tag.charset);
    if (tag.name) el.setAttribute('name', tag.name);
    if (tag.property) el.setAttribute('property', tag.property);
    if (tag.httpEquiv) el.setAttribute('http-equiv', tag.httpEquiv);
    if (tag.itemprop) el.setAttribute('itemprop', tag.itemprop);
    if (tag.content !== undefined) el.setAttribute('content', tag.content);
    doc.head.appendChild(el);
  }

  // Canonical: prefer reusing an existing <link rel="canonical"> if any
  // (e.g. injected by prerender.io) rather than adding a second one.
  const canonical = resolveUrl(config.canonical, config.baseUrl);
  if (canonical) {
    upsertMeta(doc, 'link[rel="canonical"]', { rel: 'canonical', href: canonical });
  }

  for (const tag of collectLinkTags(config)) {
    if (tag.rel === 'canonical') continue; // handled above
    const el = doc.createElement('link');
    setOwnedAttr(el);
    el.setAttribute('rel', tag.rel);
    el.setAttribute('href', tag.href);
    if (tag.hreflang) el.setAttribute('hreflang', tag.hreflang);
    if (tag.type) el.setAttribute('type', tag.type);
    if (tag.sizes) el.setAttribute('sizes', tag.sizes);
    if (tag.media) el.setAttribute('media', tag.media);
    if (tag.as) el.setAttribute('as', tag.as);
    if (tag.crossorigin) el.setAttribute('crossorigin', tag.crossorigin);
    if (tag.color) el.setAttribute('color', tag.color);
    doc.head.appendChild(el);
  }

  for (const scriptHtml of renderJsonLd(config)) {
    const tpl = doc.createElement('template');
    tpl.innerHTML = scriptHtml;
    const script = tpl.content.firstElementChild;
    if (script) {
      setOwnedAttr(script);
      doc.head.appendChild(script);
    }
  }

  return () => {
    removeOwned(doc, 'meta');
    removeOwned(doc, 'link');
    removeOwned(doc, 'script[type="application/ld+json"]');
    if (title !== undefined) doc.title = prevTitle;
  };
}
