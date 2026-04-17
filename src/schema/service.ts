import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface ServiceInput {
  '@id'?: string;
  name: string;
  description?: string;
  url?: string;
  image?: string;
  serviceType?: string;
  areaServed?: string | string[];
  provider?: JsonLdNode | { name: string; url?: string };
  offers?: {
    price?: number | string;
    priceCurrency?: string;
    priceSpecification?: {
      minPrice: number;
      maxPrice?: number;
      priceCurrency: string;
    };
  };
  /** e.g. `"Service"`, `"ProfessionalService"`, `"FinancialService"`. */
  type?: string;
}

export function service(input: ServiceInput): JsonLdNode {
  return makeNode({
    '@type': input.type ?? 'Service',
    '@id': input['@id'],
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image,
    serviceType: input.serviceType,
    areaServed: input.areaServed,
    provider: input.provider && !('@type' in input.provider)
      ? { '@type': 'Organization', name: input.provider.name, url: input.provider.url }
      : (input.provider as JsonLdNode | undefined),
    offers: input.offers
      ? makeNode({
          '@type': 'Offer',
          price: input.offers.price,
          priceCurrency: input.offers.priceCurrency,
          priceSpecification: input.offers.priceSpecification
            ? {
                '@type': 'PriceSpecification',
                minPrice: input.offers.priceSpecification.minPrice,
                maxPrice: input.offers.priceSpecification.maxPrice,
                priceCurrency: input.offers.priceSpecification.priceCurrency,
              }
            : undefined,
        })
      : undefined,
  });
}
