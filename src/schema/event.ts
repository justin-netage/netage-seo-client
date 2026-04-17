import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface PlaceInput {
  name: string;
  address?: string | {
    streetAddress?: string;
    addressLocality?: string;
    addressRegion?: string;
    postalCode?: string;
    addressCountry?: string;
  };
}

export interface EventInput {
  '@id'?: string;
  name: string;
  description?: string;
  startDate: string;
  endDate?: string;
  url?: string;
  image?: string | string[];
  eventStatus?: 'EventScheduled' | 'EventCancelled' | 'EventPostponed' | 'EventRescheduled' | 'EventMovedOnline';
  eventAttendanceMode?: 'OfflineEventAttendanceMode' | 'OnlineEventAttendanceMode' | 'MixedEventAttendanceMode';
  location?: PlaceInput | PlaceInput[] | { virtualUrl: string };
  organizer?: string | { name: string; url?: string };
  performer?: string | { name: string };
  offers?: {
    price: number | string;
    priceCurrency: string;
    url?: string;
    availability?: 'InStock' | 'SoldOut' | 'PreOrder';
    validFrom?: string;
  };
  /** e.g. `"Event"`, `"MusicEvent"`, `"SportsEvent"`, `"BusinessEvent"`. */
  type?: string;
}

function placeNode(p: PlaceInput | { virtualUrl: string }): JsonLdNode {
  if ('virtualUrl' in p) {
    return { '@type': 'VirtualLocation', url: p.virtualUrl };
  }
  const address = typeof p.address === 'string'
    ? p.address
    : p.address
      ? makeNode({ '@type': 'PostalAddress', ...p.address })
      : undefined;
  return makeNode({ '@type': 'Place', name: p.name, address });
}

export function event(input: EventInput): JsonLdNode {
  const prefix = 'https://schema.org/';
  const location = Array.isArray(input.location)
    ? input.location.map((p) => placeNode(p))
    : input.location
      ? placeNode(input.location)
      : undefined;

  return makeNode({
    '@type': input.type ?? 'Event',
    '@id': input['@id'],
    name: input.name,
    description: input.description,
    startDate: input.startDate,
    endDate: input.endDate,
    url: input.url,
    image: input.image,
    eventStatus: input.eventStatus ? `${prefix}${input.eventStatus}` : undefined,
    eventAttendanceMode: input.eventAttendanceMode ? `${prefix}${input.eventAttendanceMode}` : undefined,
    location,
    organizer: input.organizer && typeof input.organizer !== 'string'
      ? { '@type': 'Organization', name: input.organizer.name, url: input.organizer.url }
      : input.organizer,
    performer: input.performer && typeof input.performer !== 'string'
      ? { '@type': 'Person', name: input.performer.name }
      : input.performer,
    offers: input.offers
      ? makeNode({
          '@type': 'Offer',
          price: input.offers.price,
          priceCurrency: input.offers.priceCurrency,
          url: input.offers.url,
          availability: input.offers.availability ? `${prefix}${input.offers.availability}` : undefined,
          validFrom: input.offers.validFrom,
        })
      : undefined,
  });
}
