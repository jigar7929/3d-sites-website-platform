import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const path = 'dist/starter-website/browser/index.html';
const html = await readFile(path, 'utf8');
const { document } = new JSDOM(html).window;
const root = document.body.querySelector(':scope > app-root');
assert.ok(root, `${path}: missing application root`);

const component = root.querySelector(':scope > app-home > main > lib-website-kit');
assert.ok(component, `${path}: missing shared library component in the routed page`);
assert.equal(
  component.querySelector(':scope > h1')?.textContent.trim(),
  'Starter website',
  `${path}: missing or incorrect heading in the shared component`,
);
assert.equal(
  component.querySelector(':scope > p')?.textContent.trim(),
  'A foundation for your website.',
  `${path}: missing or incorrect projected content in the shared component`,
);
console.log(`Verified prerendered content in ${path}`);

const flexwrapOutput = 'dist/flexwrap-solution/browser';
const flexwrapPath = join(flexwrapOutput, 'index.html');
const flexwrapHtml = await readFile(flexwrapPath, 'utf8');
const flexwrapDocument = new JSDOM(flexwrapHtml).window.document;
const landingPage = flexwrapDocument.body.querySelector(':scope > app-root > app-flexwrap-home');
assert.ok(landingPage, `${flexwrapPath}: missing FlexWrap landing page`);
assert.equal(
  landingPage.querySelector('h1')?.textContent.trim(),
  'Protecting Surfaces. Securing Products. Delivering Confidence.',
);
assert.deepEqual(
  [...landingPage.querySelectorAll('#products h3')].map((heading) => heading.textContent.trim()),
  ['Surface Protection Film', 'Stretch Film', 'Shrink Film', 'BOPP Self-Adhesive Tape'],
);
assert.match(
  flexwrapDocument.querySelector('footer address')?.textContent ?? '',
  /Ahmedabad, Gujarat 382345/,
);
assert.ok(landingPage.querySelector('a[href="https://wa.me/919624425349"]'));
assert.equal(
  flexwrapDocument.querySelectorAll('lib-corporate-header .mega-menu .mega-card').length,
  4,
);
assert.equal(
  flexwrapDocument.querySelector('#inquiry-title')?.textContent.trim(),
  'Your requirements. Our flexibility.',
);
assert.equal(
  flexwrapDocument.title,
  'FlexWrap Solution | Surface Protection Film, Stretch Film, Shrink Film & BOPP Tape Supplier',
);
assert.match(
  flexwrapDocument.querySelector('meta[name="description"]')?.content ?? '',
  /^FlexWrap Solution offers customizable surface protection films/,
);
assert.doesNotMatch(
  flexwrapDocument.querySelector('meta[name="robots"]')?.content ?? '',
  /noindex/i,
);
assert.doesNotMatch(html, /FlexWrap Solution|flexwrapsolution@gmail\.com/);
assert.doesNotMatch(flexwrapHtml, /Starter website|A foundation for your website\./);
console.log(`Verified prerendered content in ${flexwrapPath}`);

const productDirectory = join(flexwrapOutput, 'products');
const expectedCategories = new Map([
  ['surface-protection-film', 4],
  ['stretch-film', 6],
  ['shrink-film', 0],
  ['bopp-self-adhesive-tape', 6],
]);
const seoTitles = new Set([flexwrapDocument.title]);

async function verifyPage(directory) {
  const file = join(directory, 'index.html');
  const dom = new JSDOM(await readFile(file, 'utf8'));
  try {
    const { document } = dom.window;
    assert.ok(document.querySelector('#main-content h1')?.textContent.trim(), file);
    assert.ok(document.querySelector('meta[name="description"]')?.content, file);
    assert.doesNotMatch(
      document.querySelector('meta[name="robots"]')?.content ?? '',
      /noindex/i,
      file,
    );
    assert.ok(
      document.title && !seoTitles.has(document.title),
      `${file}: duplicate or missing title`,
    );
    seoTitles.add(document.title);
  } finally {
    dom.window.close();
  }
}

await verifyPage(productDirectory);
for (const [category, count] of expectedCategories) {
  const directory = join(productDirectory, category);
  await verifyPage(directory);
  const entries = await readdir(directory, { withFileTypes: true });
  const products = entries.filter((entry) => entry.isDirectory() && entry.name !== category);
  assert.equal(products.length, count, directory);
  for (const product of products) {
    await verifyPage(join(directory, product.name));
  }
}
for (const route of ['about', 'industries', 'export', 'contact', 'request-a-quote']) {
  await verifyPage(join(flexwrapOutput, route));
}
const quotePage = new JSDOM(
  await readFile(join(flexwrapOutput, 'request-a-quote', 'index.html'), 'utf8'),
);
try {
  const { document } = quotePage.window;
  const form = document.querySelector('main lib-inquiry-form form');
  assert.ok(form, 'Missing prerendered inquiry form');
  assert.deepEqual(
    [...form.querySelectorAll('[required][name]')].map((field) => field.getAttribute('name')),
    [
      'companyName',
      'contactPerson',
      'mobileNumber',
      'emailAddress',
      'country',
      'additionalMessage',
    ],
  );
  const countries = form.querySelector('select[name="country"]');
  assert.equal(countries?.value, 'IN');
  assert.equal(countries?.options.length, 250);
  assert.equal(countries?.selectedOptions[0]?.textContent.trim(), 'India');
  assert.ok(form.querySelector('textarea[name="additionalMessage"]'));
  const quoteContact = document.querySelector('main .quote-contact');
  for (const protocol of ['tel:', 'mailto:', 'https://wa.me/']) {
    assert.ok(quoteContact?.querySelector(`a[href^="${protocol}"]`));
  }
} finally {
  quotePage.window.close();
}
console.log(
  'Verified the six prerendered inquiry fields, default country, and direct contact links',
);
const shrinkRedirect = join(productDirectory, 'shrink-film', 'shrink-film', 'index.html');
const redirectHtml = await readFile(shrinkRedirect, 'utf8');
assert.match(redirectHtml, /http-equiv="refresh"[^>]+url=\/?products\/shrink-film\/?"/i);
const notFound = new JSDOM(await readFile(join(flexwrapOutput, '404', 'index.html'), 'utf8'));
try {
  const { document } = notFound.window;
  const main = document.querySelector('main#main-content');
  assert.equal(document.title, 'Page not found | FlexWrap Solution');
  assert.equal(main?.querySelector('h1')?.textContent.trim(), 'Page not found');
  assert.ok(main?.querySelector('a[href="/"]'));
  assert.ok(main?.querySelector('a[href="/products"]'));
  assert.match(document.querySelector('meta[name="robots"]')?.content ?? '', /\bnoindex\b/i);
} finally {
  notFound.window.close();
}
console.log(
  `Verified ${seoTitles.size} distinct FlexWrap pages, the Shrink Film redirect, and the non-indexable 404`,
);
