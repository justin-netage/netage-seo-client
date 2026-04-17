import { useEffect, useRef } from 'react';
import type { SeoConfig } from '../types.js';
import { applySeo } from '../runtime.js';
import { mergeSeo } from '../render.js';

/**
 * React hook: apply an SeoConfig for the lifetime of the component. On
 * unmount the tags this hook added are removed (so route-level SEO
 * doesn't leak into the next page).
 *
 * Pass `base` once at the app root (or via context/provider) and merge
 * per-route overrides into it inside individual routes.
 */
export function useSeo(config: SeoConfig, base?: SeoConfig): void {
  // Hold onto the last config via ref so the effect dep key is stable.
  // A shallow JSON equality is the pragmatic check here; deep equality
  // is rarely worth the bundle cost for a `<head>` manager.
  const ref = useRef<string>('');
  const merged = base ? mergeSeo(base, config) : config;
  const key = JSON.stringify(merged);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (ref.current === key) return;
    ref.current = key;
    const dispose = applySeo(merged);
    return dispose;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
