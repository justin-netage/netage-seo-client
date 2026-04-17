import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Build a FAQPage JSON-LD node. Google only renders rich results for
 * pages that *actually display* the Q&A visibly — don't emit this for
 * hidden content.
 */
export function faqPage(items: FaqItem[]): JsonLdNode {
  return makeNode({
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  });
}
