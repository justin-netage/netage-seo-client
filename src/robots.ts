export interface RobotsGroup {
  /** A single user-agent or an array. Use `"*"` for all. */
  userAgent: string | string[];
  allow?: string[];
  disallow?: string[];
  /** Emits `Crawl-delay:` (most crawlers ignore this; Bing/Yandex honor it). */
  crawlDelay?: number;
}

export interface RobotsOptions {
  /** One or more groups of directives. */
  groups?: RobotsGroup[];
  /** Absolute URLs to emit as `Sitemap:` lines at the end of the file. */
  sitemaps?: string[];
  /** Arbitrary extra lines appended verbatim. */
  host?: string;
}

/**
 * Build a robots.txt string. If no groups are supplied, emits a permissive
 * `User-agent: *\nAllow: /` — a sane default for most brochure sites.
 */
export function buildRobots(options: RobotsOptions = {}): string {
  const groups = options.groups?.length
    ? options.groups
    : [{ userAgent: '*', allow: ['/'] }];

  const lines: string[] = [];

  groups.forEach((group, i) => {
    if (i > 0) lines.push('');
    const agents = Array.isArray(group.userAgent) ? group.userAgent : [group.userAgent];
    agents.forEach((ua) => lines.push(`User-agent: ${ua}`));
    group.allow?.forEach((path) => lines.push(`Allow: ${path}`));
    group.disallow?.forEach((path) => lines.push(`Disallow: ${path}`));
    if (typeof group.crawlDelay === 'number') lines.push(`Crawl-delay: ${group.crawlDelay}`);
  });

  if (options.host) {
    lines.push('');
    lines.push(`Host: ${options.host}`);
  }

  if (options.sitemaps?.length) {
    lines.push('');
    options.sitemaps.forEach((s) => lines.push(`Sitemap: ${s}`));
  }

  return `${lines.join('\n')}\n`;
}
