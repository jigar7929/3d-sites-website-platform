import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const output = 'dist/flexwrap-solution';
const browser = join(output, 'browser');
const manifest = JSON.parse(await readFile(join(output, 'prerendered-routes.json'), 'utf8'));

async function readPage(route) {
  return new JSDOM(await readFile(join(browser, route.slice(1), 'index.html'), 'utf8'));
}

const homepage = await readPage('/');
const homeCanonical = homepage.window.document
  .querySelector('link[rel="canonical"]')
  ?.getAttribute('href');
homepage.window.close();
assert.ok(homeCanonical, 'Missing homepage canonical in the prerendered output');
const origin = new URL(homeCanonical).origin;
assert.equal(new URL(origin).protocol, 'https:');

// The Angular prerender manifest is derived from the application routes, including redirects.
const urls = new Set();
for (const route of Object.keys(manifest.routes)) {
  if (route === '/404' || /^\/api(?:\/|$)/.test(route) || route.includes('*')) continue;
  assert.match(route, /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/);

  const page = await readPage(route);
  try {
    const head = page.window.document.head;
    if (head.querySelector('meta[http-equiv="refresh" i]')) continue;

    const links = head.querySelectorAll('link[rel="canonical"]');
    assert.equal(links.length, 1, `Expected one canonical URL for ${route}`);
    const url = links[0].getAttribute('href');
    assert.equal(url, `${origin}${route === '/' ? '/' : `${route}/`}`);
    assert.ok(!urls.has(url), `Duplicate canonical URL for ${route}`);
    urls.add(url);
  } finally {
    page.window.close();
  }
}
assert.ok(urls.has(`${origin}/`), 'Missing homepage in the prerender manifest');

const escapeXml = (url) =>
  url.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const entries = [...urls].sort().map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`);
await Promise.all([
  writeFile(
    join(browser, 'sitemap.xml'),
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries,
      '</urlset>',
      '',
    ].join('\n'),
  ),
  writeFile(
    join(browser, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
  ),
]);
console.log(`Generated FlexWrap sitemap and robots.txt for ${urls.size} canonical pages.`);
