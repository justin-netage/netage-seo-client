import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface OfferInput {
  price: number | string;
  priceCurrency: string;
  /** ISO-8601 date for when the price stops being valid. */
  priceValidUntil?: string;
  availability?:
    | 'InStock'
    | 'OutOfStock'
    | 'PreOrder'
    | 'BackOrder'
    | 'Discontinued'
    | 'LimitedAvailability';
  itemCondition?: 'NewCondition' | 'UsedCondition' | 'RefurbishedCondition' | 'DamagedCondition';
  url?: string;
  sku?: string;
  seller?: JsonLdNode | { name: string; url?: string };
}

export interface AggregateRatingInput {
  ratingValue: number | string;
  reviewCount?: number;
  ratingCount?: number;
  bestRating?: number;
  worstRating?: number;
}

export interface ReviewInput {
  author: string | { name: string };
  reviewRating: { ratingValue: number | string; bestRating?: number; worstRating?: number };
  reviewBody?: string;
  datePublished?: string;
  name?: string;
}

export interface ProductInput {
  '@id'?: string;
  name: string;
  description?: string;
  image?: string | string[];
  sku?: string;
  mpn?: string;
  gtin?: string;
  gtin8?: string;
  gtin12?: string;
  gtin13?: string;
  gtin14?: string;
  brand?: string | { name: string };
  category?: string;
  color?: string;
  material?: string;
  url?: string;
  offers?: OfferInput | OfferInput[];
  aggregateRating?: AggregateRatingInput;
  review?: ReviewInput[];
}

function normalizeBrand(b: ProductInput['brand']): JsonLdNode | undefined {
  if (!b) return undefined;
  if (typeof b === 'string') return { '@type': 'Brand', name: b };
  return { '@type': 'Brand', name: b.name };
}

function normalizeOffer(o: OfferInput): JsonLdNode {
  const prefix = 'https://schema.org/';
  return makeNode({
    '@type': 'Offer',
    price: o.price,
    priceCurrency: o.priceCurrency,
    priceValidUntil: o.priceValidUntil,
    availability: o.availability ? `${prefix}${o.availability}` : undefined,
    itemCondition: o.itemCondition ? `${prefix}${o.itemCondition}` : undefined,
    url: o.url,
    sku: o.sku,
    seller: o.seller && !('@type' in o.seller)
      ? { '@type': 'Organization', name: o.seller.name, url: o.seller.url }
      : (o.seller as JsonLdNode | undefined),
  });
}

function normalizeReview(r: ReviewInput): JsonLdNode {
  const author = typeof r.author === 'string'
    ? { '@type': 'Person', name: r.author }
    : { '@type': 'Person', name: r.author.name };
  return makeNode({
    '@type': 'Review',
    author,
    datePublished: r.datePublished,
    name: r.name,
    reviewBody: r.reviewBody,
    reviewRating: {
      '@type': 'Rating',
      ratingValue: r.reviewRating.ratingValue,
      bestRating: r.reviewRating.bestRating,
      worstRating: r.reviewRating.worstRating,
    },
  });
}

/** Build a Product JSON-LD node. Include `offers` for price-snippet eligibility. */
export function product(input: ProductInput): JsonLdNode {
  const offers = Array.isArray(input.offers)
    ? input.offers.map(normalizeOffer)
    : input.offers
      ? normalizeOffer(input.offers)
      : undefined;

  return makeNode({
    '@type': 'Product',
    '@id': input['@id'],
    name: input.name,
    description: input.description,
    image: input.image,
    sku: input.sku,
    mpn: input.mpn,
    gtin: input.gtin,
    gtin8: input.gtin8,
    gtin12: input.gtin12,
    gtin13: input.gtin13,
    gtin14: input.gtin14,
    brand: normalizeBrand(input.brand),
    category: input.category,
    color: input.color,
    material: input.material,
    url: input.url,
    offers,
    aggregateRating: input.aggregateRating
      ? makeNode({
          '@type': 'AggregateRating',
          ratingValue: input.aggregateRating.ratingValue,
          reviewCount: input.aggregateRating.reviewCount,
          ratingCount: input.aggregateRating.ratingCount,
          bestRating: input.aggregateRating.bestRating,
          worstRating: input.aggregateRating.worstRating,
        })
      : undefined,
    review: input.review?.map(normalizeReview),
  });
}
