import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface PersonInput {
  '@id'?: string;
  name: string;
  givenName?: string;
  familyName?: string;
  additionalName?: string;
  url?: string;
  image?: string;
  jobTitle?: string;
  description?: string;
  email?: string;
  telephone?: string;
  birthDate?: string;
  gender?: 'male' | 'female' | string;
  nationality?: string;
  worksFor?: JsonLdNode | string;
  sameAs?: string[];
  knowsAbout?: string[];
  alumniOf?: string | JsonLdNode;
}

export function person(input: PersonInput): JsonLdNode {
  return makeNode({
    '@type': 'Person',
    '@id': input['@id'],
    name: input.name,
    givenName: input.givenName,
    familyName: input.familyName,
    additionalName: input.additionalName,
    url: input.url,
    image: input.image,
    jobTitle: input.jobTitle,
    description: input.description,
    email: input.email,
    telephone: input.telephone,
    birthDate: input.birthDate,
    gender: input.gender,
    nationality: input.nationality,
    worksFor: input.worksFor,
    sameAs: input.sameAs,
    knowsAbout: input.knowsAbout,
    alumniOf: input.alumniOf,
  });
}
