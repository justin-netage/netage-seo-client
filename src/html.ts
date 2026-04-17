/**
 * Minimal HTML utilities. We escape aggressively since user-supplied
 * strings flow into rendered `<meta>` / `<link>` / `<script>` attributes.
 */

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c] ?? c);
}

/** Escape a string for safe inclusion inside a `<script>` body. */
export function escapeScript(value: string): string {
  // `</script>` and HTML-comment openers are the only sequences that can
  // escape a `<script type="application/ld+json">` block.
  return value
    .replace(/<\/(script)/gi, '<\\/$1')
    .replace(/<!--/g, '<\\!--');
}

export function attr(name: string, value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null || value === false) return '';
  if (value === true) return ` ${name}`;
  return ` ${name}="${escapeHtml(String(value))}"`;
}

/** Drop `undefined` entries recursively so JSON-LD output stays clean. */
export function pruneUndefined<T>(input: T): T {
  if (Array.isArray(input)) {
    return input
      .map((v) => pruneUndefined(v))
      .filter((v) => v !== undefined) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (value === undefined) continue;
      const cleaned = pruneUndefined(value);
      if (cleaned === undefined) continue;
      out[key] = cleaned;
    }
    return out as T;
  }
  return input;
}

export function resolveUrl(maybeRelative: string | undefined, baseUrl: string | undefined): string | undefined {
  if (!maybeRelative) return undefined;
  if (!baseUrl) return maybeRelative;
  try {
    return new URL(maybeRelative, baseUrl).toString();
  } catch {
    return maybeRelative;
  }
}
