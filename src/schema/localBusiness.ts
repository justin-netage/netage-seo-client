import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';
import { organization, type OrganizationInput } from './organization.js';

export interface OpeningHoursInput {
  /** e.g. `["Mo","Tu","We","Th","Fr"]` */
  dayOfWeek: string[];
  /** `"09:00"` */
  opens: string;
  /** `"17:00"` */
  closes: string;
  validFrom?: string;
  validThrough?: string;
}

export interface LocalBusinessInput extends OrganizationInput {
  priceRange?: string;
  /** `["Cash","Credit Card","Debit Card"]` */
  paymentAccepted?: string[] | string;
  /** `"All major areas"` or `["Cape Town","Johannesburg"]` */
  areaServed?: string | string[];
  currenciesAccepted?: string | string[];
  openingHours?: OpeningHoursInput[];
  geo?: { latitude: number; longitude: number };
  /** Subtypes: `Restaurant`, `Dentist`, `Plumber`, `Store`, etc. */
  type?: string;
}

/**
 * Build a LocalBusiness (or subtype) JSON-LD node. This is the right pick
 * for any brick-and-mortar or service-area business — Google uses it for
 * Maps listings and local pack results.
 */
export function localBusiness(input: LocalBusinessInput): JsonLdNode {
  const baseOrg = organization({ ...input, type: input.type ?? 'LocalBusiness' });
  return makeNode({
    ...baseOrg,
    priceRange: input.priceRange,
    paymentAccepted: input.paymentAccepted,
    currenciesAccepted: input.currenciesAccepted,
    areaServed: input.areaServed,
    geo: input.geo
      ? { '@type': 'GeoCoordinates', latitude: input.geo.latitude, longitude: input.geo.longitude }
      : undefined,
    openingHoursSpecification: input.openingHours?.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dayOfWeek,
      opens: h.opens,
      closes: h.closes,
      validFrom: h.validFrom,
      validThrough: h.validThrough,
    })),
  });
}
