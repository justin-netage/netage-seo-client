/**
 * Shared public types for @justin-netage/netage-seo-client.
 */

export type RobotsIndex = 'index' | 'noindex';
export type RobotsFollow = 'follow' | 'nofollow';

export interface RobotsDirective {
  index?: boolean;
  follow?: boolean;
  noarchive?: boolean;
  nosnippet?: boolean;
  noimageindex?: boolean;
  notranslate?: boolean;
  maxSnippet?: number;
  maxImagePreview?: 'none' | 'standard' | 'large';
  maxVideoPreview?: number;
}

export interface OpenGraphImage {
  url: string;
  secureUrl?: string;
  type?: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface OpenGraphArticle {
  publishedTime?: string;
  modifiedTime?: string;
  expirationTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
}

export interface OpenGraphProfile {
  firstName?: string;
  lastName?: string;
  username?: string;
  gender?: 'male' | 'female';
}

export interface OpenGraphVideo {
  url: string;
  secureUrl?: string;
  type?: string;
  width?: number;
  height?: number;
}

export interface OpenGraph {
  title?: string;
  description?: string;
  url?: string;
  type?:
    | 'website'
    | 'article'
    | 'book'
    | 'profile'
    | 'music.song'
    | 'music.album'
    | 'music.playlist'
    | 'music.radio_station'
    | 'video.movie'
    | 'video.episode'
    | 'video.tv_show'
    | 'video.other'
    | string;
  siteName?: string;
  locale?: string;
  localeAlternate?: string[];
  images?: OpenGraphImage[];
  videos?: OpenGraphVideo[];
  article?: OpenGraphArticle;
  profile?: OpenGraphProfile;
  determiner?: 'a' | 'an' | 'the' | '' | 'auto';
}

export interface Twitter {
  card?: 'summary' | 'summary_large_image' | 'app' | 'player';
  site?: string;
  siteId?: string;
  creator?: string;
  creatorId?: string;
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
}

export interface MetaTag {
  name?: string;
  property?: string;
  httpEquiv?: string;
  charset?: string;
  content?: string;
  itemprop?: string;
}

export interface LinkTag {
  rel: string;
  href: string;
  hreflang?: string;
  type?: string;
  sizes?: string;
  media?: string;
  as?: string;
  crossorigin?: 'anonymous' | 'use-credentials';
  color?: string;
}

export interface Icon {
  rel?: 'icon' | 'apple-touch-icon' | 'mask-icon' | 'shortcut icon';
  href: string;
  sizes?: string;
  type?: string;
  color?: string;
}

export interface Hreflang {
  lang: string;
  href: string;
}

/**
 * A single JSON-LD node. Use `string | JsonLdNode | JsonLdNode[]` for
 * nested values; the serializer will render correctly either way.
 */
export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | JsonLdNode
  | JsonLdValue[];

export interface JsonLdNode {
  '@context'?: string | Record<string, string>;
  '@type'?: string | string[];
  '@id'?: string;
  '@graph'?: JsonLdNode[];
  [key: string]: JsonLdValue | undefined;
}

export interface SeoConfig {
  /** Page title. Will be wrapped by `titleTemplate` if both are set. */
  title?: string;
  /** e.g. `"%s | My Site"`. `%s` is replaced with `title`. */
  titleTemplate?: string;
  /** Fallback when `title` is undefined. */
  defaultTitle?: string;
  /** Meta description (keep under ~160 chars for best snippet display). */
  description?: string;
  /** Keywords (rarely useful for Google but still honored by some engines). */
  keywords?: string[];
  /** Absolute canonical URL for this page. Relative values are resolved against `baseUrl`. */
  canonical?: string;
  /**
   * Absolute base URL of the site (no trailing slash), used to resolve
   * relative `canonical`, OG `url`, sitemap entries, etc.
   */
  baseUrl?: string;
  /** Document language, e.g. `"en"`, `"en-US"`. */
  lang?: string;
  /** Author name (rendered as `<meta name="author">`). */
  author?: string;
  /** Publisher name (rendered as `<meta name="publisher">`). */
  publisher?: string;
  /** `<meta name="robots">` — pass a string or a structured directive. */
  robots?: string | RobotsDirective;
  /** Google-only crawler directives, `<meta name="googlebot">`. */
  googlebot?: string | RobotsDirective;
  /** Theme color (`<meta name="theme-color">`). */
  themeColor?: string;
  /** Viewport (`<meta name="viewport">`). Defaults to mobile-friendly if omitted. */
  viewport?: string;
  /** Character set (`<meta charset>`). Defaults to `utf-8`. */
  charset?: string;
  /** Open Graph tags. */
  openGraph?: OpenGraph;
  /** Twitter card tags. */
  twitter?: Twitter;
  /** Arbitrary extra `<meta>` tags. */
  meta?: MetaTag[];
  /** Arbitrary extra `<link>` tags. */
  link?: LinkTag[];
  /** Site/app icons (favicons, apple-touch-icon, etc). */
  icons?: Icon[];
  /** Alternate-language `<link rel="alternate" hreflang>` entries. */
  hreflang?: Hreflang[];
  /** Next/prev pagination links. */
  prevHref?: string;
  nextHref?: string;
  /** One or many JSON-LD nodes. Multiple nodes yield multiple `<script>` tags. */
  jsonLd?: JsonLdNode | JsonLdNode[];
}
