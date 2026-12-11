/** Format an absolute business page URL with a trailing slash and without query strings. */
export function canonicalPageUrl(origin: string, path: string): string {
  const production = new URL(origin);
  if (
    production.protocol !== 'https:' ||
    production.hostname === 'localhost' ||
    production.hostname.endsWith('.localhost') ||
    /^[\d.]+$/.test(production.hostname) ||
    production.hostname.startsWith('[') ||
    production.username ||
    production.password ||
    production.href !== `${production.origin}/`
  ) {
    throw new Error('SEO origin must be a public HTTPS origin.');
  }

  const page = new URL(path, production);
  if (page.origin !== production.origin || page.username || page.password) {
    throw new Error('Canonical page must belong to the configured production origin.');
  }

  page.pathname = `${page.pathname.replace(/\/+$/, '')}/`;
  page.search = '';
  page.hash = '';
  return page.href;
}
