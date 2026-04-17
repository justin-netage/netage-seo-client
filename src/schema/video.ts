import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface VideoInput {
  name: string;
  description: string;
  /** Absolute URL to the thumbnail image. Required for Google video rich result. */
  thumbnailUrl: string | string[];
  uploadDate: string;
  contentUrl?: string;
  embedUrl?: string;
  duration?: string;
  /** `"https://schema.org/TrueFact"` or the literal boolean string per schema. */
  hasPart?: Array<{ name: string; startOffset: number; endOffset?: number; url?: string }>;
  transcript?: string;
  publication?: {
    publishedOn?: string;
    isLiveBroadcast?: boolean;
    startDate?: string;
    endDate?: string;
  };
}

export function video(input: VideoInput): JsonLdNode {
  return makeNode({
    '@type': 'VideoObject',
    name: input.name,
    description: input.description,
    thumbnailUrl: input.thumbnailUrl,
    uploadDate: input.uploadDate,
    contentUrl: input.contentUrl,
    embedUrl: input.embedUrl,
    duration: input.duration,
    transcript: input.transcript,
    hasPart: input.hasPart?.map((clip) => ({
      '@type': 'Clip',
      name: clip.name,
      startOffset: clip.startOffset,
      endOffset: clip.endOffset,
      url: clip.url,
    })),
    publication: input.publication
      ? {
          '@type': 'BroadcastEvent',
          isLiveBroadcast: input.publication.isLiveBroadcast,
          startDate: input.publication.startDate,
          endDate: input.publication.endDate,
        }
      : undefined,
  });
}
