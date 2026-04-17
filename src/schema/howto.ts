import type { JsonLdNode } from '../types.js';
import { makeNode } from './utils.js';

export interface HowToStepInput {
  name: string;
  text: string;
  image?: string;
  url?: string;
}

export interface HowToSupplyInput {
  name: string;
  image?: string;
  requiredQuantity?: number | string;
}

export interface HowToToolInput {
  name: string;
  image?: string;
}

export interface HowToInput {
  name: string;
  description?: string;
  image?: string | string[];
  totalTime?: string;
  estimatedCost?: { value: number | string; currency: string };
  supply?: HowToSupplyInput[];
  tool?: HowToToolInput[];
  step: HowToStepInput[];
}

export function howto(input: HowToInput): JsonLdNode {
  return makeNode({
    '@type': 'HowTo',
    name: input.name,
    description: input.description,
    image: input.image,
    totalTime: input.totalTime,
    estimatedCost: input.estimatedCost
      ? {
          '@type': 'MonetaryAmount',
          value: input.estimatedCost.value,
          currency: input.estimatedCost.currency,
        }
      : undefined,
    supply: input.supply?.map((s) => ({
      '@type': 'HowToSupply',
      name: s.name,
      image: s.image,
      requiredQuantity: s.requiredQuantity,
    })),
    tool: input.tool?.map((t) => ({
      '@type': 'HowToTool',
      name: t.name,
      image: t.image,
    })),
    step: input.step.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
      image: s.image,
      url: s.url,
    })),
  });
}
