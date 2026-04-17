import { watch, onBeforeUnmount, onMounted, type Ref, isRef } from 'vue';
import type { SeoConfig } from '../types.js';
import { applySeo } from '../runtime.js';
import { mergeSeo } from '../render.js';

type MaybeRef<T> = T | Ref<T>;

function unwrap<T>(value: MaybeRef<T>): T {
  return isRef(value) ? value.value : value;
}

/**
 * Vue composable: apply an SeoConfig for the lifetime of the component.
 * Accepts either a plain object or a `ref` — reactive updates flow
 * through automatically.
 */
export function useSeo(config: MaybeRef<SeoConfig>, base?: MaybeRef<SeoConfig>): void {
  if (typeof document === 'undefined') return;

  let dispose: (() => void) | undefined;

  const apply = () => {
    if (dispose) dispose();
    const merged = base
      ? mergeSeo(unwrap(base), unwrap(config))
      : unwrap(config);
    dispose = applySeo(merged);
  };

  onMounted(apply);

  if (isRef(config) || isRef(base)) {
    watch(
      () => [unwrap(config), base ? unwrap(base) : undefined] as const,
      apply,
      { deep: true },
    );
  }

  onBeforeUnmount(() => {
    if (dispose) dispose();
  });
}
