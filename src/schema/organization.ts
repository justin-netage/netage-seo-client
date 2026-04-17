import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface PostalAddressInput {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
  poBox?: string;
}

export interface ContactPointInput {
  telephone?: string;
  email?: string;
  contactType?: string;
  areaServed?: string | string[];
  availableLanguage?: string | string[];
  hoursAvailable?: string;
}

export interface OrganizationInput {
  '@id'?: string;
  name: string;
  url?: string;
  /** Absolute URL to a square-ish logo (at least 112x112 per Google). */
  logo?: string;
  description?: string;
  legalName?: string;
  foundingDate?: string;
  email?: string;
  telephone?: string;
  /** Social profile URLs, Wikipedia pages, etc. */
  sameAs?: string[];
  address?: PostalAddressInput;
  contactPoint?: ContactPointInput | ContactPointInput[];
  taxID?: string;
  vatID?: string;
  duns?: string;
  /** Override to "@type": "NewsMediaOrganization", "NGO", etc. */
  type?: string;
}

function postalAddress(a: PostalAddressInput): JsonLdNode {
  return makeNode({
    '@type': 'PostalAddress',
    streetAddress: a.streetAddress,
    addressLocality: a.addressLocality,
    addressRegion: a.addressRegion,
    postalCode: a.postalCode,
    addressCountry: a.addressCountry,
    postOfficeBoxNumber: a.poBox,
  });
}

function contactPoint(c: ContactPointInput): JsonLdNode {
  return makeNode({
    '@type': 'ContactPoint',
    telephone: c.telephone,
    email: c.email,
    contactType: c.contactType,
    areaServed: c.areaServed,
    availableLanguage: c.availableLanguage,
    hoursAvailable: c.hoursAvailable,
  });
}

/**
 * Build an Organization JSON-LD node. A good default pick for
 * homepages — helps Google populate the knowledge panel / sitelinks.
 */
export function organization(input: OrganizationInput): JsonLdNode {
  const contacts = Array.isArray(input.contactPoint)
    ? input.contactPoint.map(contactPoint)
    : input.contactPoint
      ? contactPoint(input.contactPoint)
      : undefined;

  return makeNode({
    '@type': input.type ?? 'Organization',
    '@id': input['@id'],
    name: input.name,
    legalName: input.legalName,
    url: input.url,
    logo: input.logo,
    description: input.description,
    foundingDate: input.foundingDate,
    email: input.email,
    telephone: input.telephone,
    sameAs: input.sameAs,
    address: input.address ? postalAddress(input.address) : undefined,
    contactPoint: contacts,
    taxID: input.taxID,
    vatID: input.vatID,
    duns: input.duns,
  });
}
