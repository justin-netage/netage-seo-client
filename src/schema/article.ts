import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface AuthorInput {
  name: string;
  url?: string;
  image?: string;
  jobTitle?: string;
  sameAs?: string[];
}

export interface ArticleInput {
  '@id'?: string;
  /** `Article` | `NewsArticle` | `BlogPosting` | `TechArticle` | ... */
  type?: 'Article' | 'NewsArticle' | 'BlogPosting' | 'TechArticle' | 'ScholarlyArticle' | 'Report' | string;
  headline: string;
  description?: string;
  url?: string;
  mainEntityOfPage?: string | JsonLdNode;
  image?: string | string[];
  datePublished: string;
  dateModified?: string;
  author: AuthorInput | AuthorInput[] | string;
  publisher?: JsonLdNode | { name: string; logo?: string };
  keywords?: string[] | string;
  articleSection?: string;
  wordCount?: number;
  inLanguage?: string;
  isAccessibleForFree?: boolean;
}

function personOrString(a: AuthorInput | string): JsonLdNode | string {
  if (typeof a === 'string') return a;
  return makeNode({
    '@type': 'Person',
    name: a.name,
    url: a.url,
    image: a.image,
    jobTitle: a.jobTitle,
    sameAs: a.sameAs,
  });
}

function normalizePublisher(p: ArticleInput['publisher']): JsonLdNode | undefined {
  if (!p) return undefined;
  if ('@type' in p) return p as JsonLdNode;
  const simple = p as { name: string; logo?: string };
  return makeNode({
    '@type': 'Organization',
    name: simple.name,
    logo: simple.logo
      ? { '@type': 'ImageObject', url: simple.logo }
      : undefined,
  });
}

/**
 * Build an Article (or subtype) JSON-LD node. For news content, pass
 * `type: "NewsArticle"`; for blog posts, `"BlogPosting"`.
 */
export function article(input: ArticleInput): JsonLdNode {
  const authors = Array.isArray(input.author)
    ? input.author.map(personOrString)
    : personOrString(input.author);

  return makeNode({
    '@type': input.type ?? 'Article',
    '@id': input['@id'],
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: input.mainEntityOfPage ?? input.url,
    image: input.image,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    author: authors,
    publisher: normalizePublisher(input.publisher),
    keywords: Array.isArray(input.keywords) ? input.keywords.join(', ') : input.keywords,
    articleSection: input.articleSection,
    wordCount: input.wordCount,
    inLanguage: input.inLanguage,
    isAccessibleForFree: input.isAccessibleForFree,
  });
}
