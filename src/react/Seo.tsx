import type { SeoConfig } from '../types.js';
import { useSeo } from './useSeo.js';

export interface SeoProps extends SeoConfig {
  /**
   * Optional base config to merge against. Usually you'll pass the site
   * defaults from an app-level `<SeoProvider>` or constant.
   */
  base?: SeoConfig;
}

/**
 * Declarative component wrapper around `useSeo`. Render this once per
 * route; the tags it owns are removed on unmount.
 *
 * ```tsx
 * <Seo
 *   title="About us"
 *   description="Who we are..."
 *   canonical="/about"
 *   openGraph={{ type: "website", images: [{ url: "/og.png" }] }}
 * />
 * ```
 */
export function Seo({ base, ...config }: SeoProps): null {
  useSeo(config as SeoConfig, base);
  return null;
}
