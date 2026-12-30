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
assert.equal(
  document.querySelector(
    'link[rel="canonical"], meta[property^="og:"], script[type="application/ld+json"]',
  ),
  null,
);
for (const asset of [
  'sitemap.xml',
  'robots.txt',
  'images/brand/flexwrap-share.png',
  'images/hero/about.webp',
  'images/catalogue/stretch-film.webp',
]) {
  await assert.rejects(readFile(join('dist/starter-website/browser', asset)), { code: 'ENOENT' });
}
console.log(`Verified prerendered content in ${path}`);

const flexwrapOutput = 'dist/flexwrap-solution/browser';
const flexwrapPath = join(flexwrapOutput, 'index.html');
const flexwrapHtml = await readFile(flexwrapPath, 'utf8');
const flexwrapDocument = new JSDOM(flexwrapHtml).window.document;
const favicon = await readFile(join(flexwrapOutput, 'favicon.png'));
assert.equal(favicon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
assert.equal(favicon.readUInt32BE(16), 96);
assert.equal(favicon.readUInt32BE(20), 96);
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
const origin = 'https://www.flexwrapsolution.com';
const sharePath = '/images/brand/flexwrap-share.png';
const expectPublicIndexing = process.env['FLEXWRAP_EXPECT_INDEXING'] === '1';
const pagesHeaders = await readFile(join(flexwrapOutput, '_headers'), 'utf8');
const headerRules = pagesHeaders.trim().split(/\r?\n\r?\n/);
for (const host of [
  'https://flexwrapsolution.com/*',
  'https://:project.pages.dev/*',
  'https://:version.:project.pages.dev/*',
]) {
  assert.ok(
    headerRules.some((rule) => {
      const [pattern, ...headers] = rule.split(/\r?\n/);
      return (
        pattern === host && headers.some((header) => header.trim() === 'X-Robots-Tag: noindex')
      );
    }),
    `${host}: missing Cloudflare noindex header`,
  );
}
const seoTitles = new Set();
const seoDescriptions = new Set();
const canonicals = new Set();

function single(document, selector, label) {
  const matching = document.head.querySelectorAll(selector);
  assert.equal(matching.length, 1, `${label}: expected one ${selector}`);
  return matching[0];
}

function verifySeo(document, route) {
  const icon = single(document, 'link[rel="icon"]', route);
  assert.equal(icon.getAttribute('href'), '/favicon.png', route);
  assert.equal(icon.getAttribute('type'), 'image/png', route);
  assert.equal(icon.getAttribute('sizes'), '96x96', route);
  const title = single(document, 'title', route).textContent.trim();
  const meta = (key) => single(document, `meta[name="${key}"]`, route).content;
  const og = (key) => single(document, `meta[property="og:${key}"]`, route).content;
  const description = meta('description').trim();
  assert.ok(title && !seoTitles.has(title), `${route}: duplicate or missing title`);
  assert.ok(
    description && !seoDescriptions.has(description),
    `${route}: duplicate or missing description`,
  );
  seoTitles.add(title);
  seoDescriptions.add(description);

  const canonical = single(document, 'link[rel="canonical"]', route).getAttribute('href');
  assert.equal(canonical, `${origin}${route}`);
  assert.ok(!canonicals.has(canonical));
  canonicals.add(canonical);
  if (expectPublicIndexing) {
    assert.equal(document.head.querySelector('meta[name="robots"]'), null, route);
  } else {
    assert.equal(
      meta('robots'),
      'noindex, follow',
      `${route}: indexing must await release approval`,
    );
  }

  assert.equal(og('site_name'), 'FlexWrap Solution');
  assert.equal(og('type'), 'website');
  assert.equal(og('url'), canonical);
  assert.equal(og('title'), title);
  assert.equal(og('description'), description);
  assert.equal(og('image'), `${origin}${sharePath}`);
  assert.equal(og('image:alt'), 'FlexWrap Solution logo');
  assert.equal(meta('twitter:card'), 'summary_large_image');
  assert.equal(meta('twitter:title'), title);
  assert.equal(meta('twitter:description'), description);
  assert.equal(meta('twitter:image'), og('image'));
  assert.equal(meta('twitter:image:alt'), og('image:alt'));

  const schema = JSON.parse(
    single(document, 'script[type="application/ld+json"]', route).textContent,
  );
  assert.equal(schema['@context'], 'https://schema.org');
  const graph = schema['@graph'];
  assert.ok(Array.isArray(graph));
  const nodes = new Map(graph.map((node) => [node['@type'], node]));
  assert.equal(nodes.size, graph.length, `${route}: repeated structured-data entity`);
  for (const node of graph) assert.ok(node['@id'].startsWith(`${origin}/`));
  const webpage = nodes.get('WebPage') ?? nodes.get('CollectionPage');
  assert.equal(webpage?.url, canonical);
  assert.equal(webpage.name, title);
  assert.equal(webpage.description, description);
  assert.deepEqual(webpage.isPartOf, { '@id': `${origin}/#website` });

  if (route === '/') {
    const organization = nodes.get('Organization');
    assert.equal(organization?.name, 'FlexWrap Solution');
    assert.equal(organization?.url, `${origin}/`);
    assert.equal(organization?.logo, `${origin}/images/brand/flexwrap-logo.svg`);
    assert.equal(organization?.telephone, '+91 96244 25349');
    assert.equal(organization?.email, 'flexwrapsolution@gmail.com');
    assert.equal(organization?.address.addressLocality, 'Ahmedabad');
    assert.equal(organization?.address.postalCode, '382345');
    assert.equal(nodes.get('WebSite')?.url, `${origin}/`);
    assert.deepEqual(nodes.get('WebSite')?.publisher, { '@id': organization['@id'] });
    assert.ok(!nodes.has('BreadcrumbList'));
  } else {
    assert.ok(!nodes.has('Organization') && !nodes.has('WebSite'), route);
    const visibleTrail = [
      ...document.querySelectorAll('.breadcrumbs a, .breadcrumbs [aria-current="page"]'),
    ];
    const breadcrumb = nodes.get('BreadcrumbList');
    assert.ok(breadcrumb, route);
    assert.deepEqual(webpage.breadcrumb, { '@id': breadcrumb['@id'] });
    assert.deepEqual(
      breadcrumb.itemListElement,
      visibleTrail.map((element, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: element.textContent.trim(),
        item: element.hasAttribute('href')
          ? `${origin}${element.getAttribute('href').replace(/\/+$/, '')}/`
          : canonical,
      })),
    );
  }

  const links = [...document.querySelectorAll('.catalogue-grid a, .list-links a')];
  const itemList = nodes.get('ItemList');
  if (links.length) {
    assert.ok(itemList, route);
    assert.equal(webpage['@type'], 'CollectionPage');
    assert.deepEqual(webpage.mainEntity, { '@id': itemList['@id'] });
    assert.deepEqual(
      itemList.itemListElement.map(({ position, url }) => [position, url]),
      links.map((link, index) => [index + 1, `${origin}${link.getAttribute('href')}/`]),
    );
  } else {
    assert.ok(!itemList, route);
  }
  assert.ok(!nodes.has('Product'), route);
}

verifySeo(flexwrapDocument, '/');
assert.equal(landingPage.querySelector('app-inner-page-banner'), null);

const heroAssets = new Set();
const catalogueAssets = new Set();
const productIntroductions = new Set();
const categoryGuidance = new Map();
const categoryPaths = [...expectedCategories.keys()].map((slug) => `/products/${slug}`);
const textItems = (content, selector) =>
  [...content.querySelectorAll(selector)].map((element) => element.textContent.trim());

function verifyCardImages(cards, destinations, label) {
  assert.deepEqual(
    [...cards].map((card) => card.getAttribute('href')).sort(),
    [...destinations].sort(),
    label,
  );
  for (const card of cards) {
    const route = card.getAttribute('href');
    const asset = `${route.split('/').at(-1)}.webp`;
    const images = card.querySelectorAll('img');
    assert.equal(images.length, 1, `${label}: ${route}`);
    assert.equal(images[0].getAttribute('src'), `/images/catalogue/${asset}`, route);
    assert.equal(images[0].getAttribute('alt'), '', route);
    assert.equal(images[0].getAttribute('width'), '640', route);
    assert.equal(images[0].getAttribute('height'), '416', route);
    assert.match(card.textContent, /AI illustration/, route);
    catalogueAssets.add(asset);
  }
}

verifyCardImages(flexwrapDocument.querySelectorAll('.mega-card'), categoryPaths, 'Products menu');
assert.deepEqual(textItems(flexwrapDocument, '.mega-card .eyebrow'), [
  'Protect',
  'Secure',
  'Bundle',
  'Seal',
]);
verifyCardImages(
  landingPage.querySelectorAll('.range-card'),
  categoryPaths,
  'Homepage product range',
);

async function verifyInnerContent(document, route) {
  const segments = route.split('/').filter(Boolean);
  const asset = `${segments.at(-1)}.webp`;
  const images = document.querySelectorAll('app-inner-page-banner .inner-banner-image');
  assert.equal(images.length, 1, `${route}: expected one inner-page image`);
  const image = images[0];
  assert.equal(image.getAttribute('src'), `/images/hero/${asset}`, route);
  assert.equal(image.getAttribute('alt'), '', route);
  assert.equal(image.getAttribute('width'), '1920', route);
  assert.equal(image.getAttribute('height'), '700', route);
  assert.equal(
    document.querySelector('app-inner-page-banner .image-credit')?.textContent.trim(),
    'AI-generated illustration',
    route,
  );
  assert.ok(!heroAssets.has(asset), `${route}: image assigned to more than one page`);
  heroAssets.add(asset);
  const bytes = await readFile(join(flexwrapOutput, 'images', 'hero', asset));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', asset);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', asset);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, asset);
  const mobileImage = document.querySelector('.inner-banner-media source');
  if (segments[0] === 'products') {
    assert.equal(mobileImage?.getAttribute('media'), '(max-width: 36rem)', route);
    assert.equal(mobileImage?.getAttribute('srcset'), `/images/catalogue/${asset}`, route);
    assert.equal(
      document.querySelector('app-inner-page-banner .mobile-credit')?.textContent.trim(),
      'AI illustration',
      route,
    );
    catalogueAssets.add(asset);
  } else {
    assert.equal(mobileImage, null, route);
  }
  assert.equal(
    document.querySelector('footer img[src*="/catalogue/"], .breadcrumbs img'),
    null,
    route,
  );

  const content = document.querySelector('.catalogue-content, .information-content');
  assert.ok(content?.querySelector('h2')?.textContent.trim(), `${route}: missing body content`);
  if (route === '/products/') {
    verifyCardImages(content.querySelectorAll('.catalogue-grid a'), categoryPaths, route);
    assert.ok(content.querySelector('#catalogue-inquiry + p')?.textContent.trim(), route);
  } else if (segments[0] === 'products' && segments.length === 2) {
    assert.ok(content.querySelector('#category-selection + p')?.textContent.trim(), route);
    const applications = textItems(content, '[aria-labelledby="applications"] li');
    const specifications = textItems(content, '[aria-labelledby="specs"] .specs > div');
    assert.ok(applications.length && specifications.length, route);
    const productLinks = [...content.querySelectorAll('.list-links a')];
    const products = productLinks.map((link) => link.getAttribute('href'));
    verifyCardImages(productLinks, products, route);
    categoryGuidance.set(segments[1], { applications, specifications, products });
  }
  if (route === '/about/') {
    assert.match(
      content.querySelector('[aria-labelledby="company-facts"]').textContent,
      /26 December 2023/,
    );
    assert.ok(content.querySelector('[aria-labelledby="values"] li'));
  } else if (route === '/industries/') {
    assert.equal(content.querySelectorAll('.industry-list li').length, 10);
    verifyCardImages(content.querySelectorAll('.category-links a'), categoryPaths, route);
  } else if (route === '/export/') {
    assert.ok(content.querySelector('[aria-labelledby="export-buyers"] li'));
    assert.ok(content.querySelector('[aria-labelledby="export-services"] li'));
    assert.ok(
      content.querySelector('[aria-labelledby="export-inquiry"] a[href="/request-a-quote"]'),
    );
  } else if (route === '/contact/') {
    assert.match(content.querySelector('address').textContent, /Ahmedabad, Gujarat 382345/);
    assert.ok(content.querySelector('address a[href^="https://maps.app.goo.gl/"]'));
  }
  if (segments[0] !== 'products' || segments.length !== 3) return;

  const intro = content.querySelector('#product-overview + p')?.textContent.trim();
  assert.ok(intro?.split(/\s+/).length >= 20, `${route}: missing product introduction`);
  assert.ok(!productIntroductions.has(intro), `${route}: duplicate product introduction`);
  productIntroductions.add(intro);
  assert.ok(
    content.querySelector(`.product-intro a[href="${route.slice(0, -1)}#specs"]`),
    `${route}: missing in-page category guidance link`,
  );
  const category = categoryGuidance.get(segments[1]);
  const applications = textItems(content, '[aria-labelledby="category-applications"] li');
  assert.ok(applications.length >= 2, `${route}: missing category application examples`);
  assert.ok(
    applications.every((application) => category.applications.includes(application)),
    `${route}: product guidance includes an example absent from the category`,
  );
  assert.equal(
    content.querySelector('#specs')?.textContent.trim(),
    'Indicative category specifications',
  );
  assert.deepEqual(
    textItems(content, '[aria-labelledby="specs"] .specs > div'),
    category.specifications,
    `${route}: product guidance diverges from actual category specifications`,
  );
  assert.equal(content.querySelector('.confirmed-product-information'), null, route);
  verifyCardImages(
    content.querySelectorAll('.related-products a'),
    category.products.filter((href) => href !== route.slice(0, -1)),
    `${route}: related products`,
  );
  assert.ok(
    content.querySelector('[aria-labelledby="product-inquiry"] a[href="/request-a-quote"]'),
  );
}

async function verifyPage(directory) {
  const file = join(directory, 'index.html');
  const dom = new JSDOM(await readFile(file, 'utf8'));
  try {
    const { document } = dom.window;
    assert.ok(document.querySelector('#main-content h1')?.textContent.trim(), file);
    const route = directory.split(/[\\/]/).join('/').slice(flexwrapOutput.length);
    verifySeo(document, `${route}/`);
    await verifyInnerContent(document, `${route}/`);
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
  assert.deepEqual(
    [...categoryGuidance.get(category).products].sort(),
    products.map((product) => `/products/${category}/${product.name}`).sort(),
    directory,
  );
  for (const product of products) {
    await verifyPage(join(directory, product.name));
  }
}
for (const route of ['about', 'industries', 'export', 'contact', 'request-a-quote']) {
  await verifyPage(join(flexwrapOutput, route));
}
assert.equal(canonicals.size, 27);
assert.equal(productIntroductions.size, 16);
assert.equal(heroAssets.size, 26);
assert.equal(catalogueAssets.size, 21);
assert.deepEqual(
  (await readdir(join(flexwrapOutput, 'images', 'hero'))).sort(),
  [...heroAssets].sort(),
);
console.log(
  `Verified ${heroAssets.size} illustrated banners and ${productIntroductions.size} distinct product pages`,
);
const catalogueDirectory = join(flexwrapOutput, 'images', 'catalogue');
assert.deepEqual((await readdir(catalogueDirectory)).sort(), [...catalogueAssets].sort());
for (const asset of catalogueAssets) {
  const bytes = await readFile(join(catalogueDirectory, asset));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', asset);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', asset);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, asset);
}
console.log(
  `Verified ${catalogueAssets.size} WebP assets across the menu, catalogue, related products, industries and mobile banners`,
);

const sitemap = new JSDOM(await readFile(join(flexwrapOutput, 'sitemap.xml'), 'utf8'), {
  contentType: 'text/xml',
});
try {
  const { document } = sitemap.window;
  const root = document.documentElement;
  const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
  assert.equal(root.localName, 'urlset');
  assert.equal(root.namespaceURI, namespace);
  const urls = [...root.children].map((entry) => {
    assert.equal(entry.localName, 'url');
    assert.equal(entry.namespaceURI, namespace);
    assert.equal(entry.children.length, 1);
    assert.equal(entry.firstElementChild.localName, 'loc');
    assert.equal(entry.firstElementChild.namespaceURI, namespace);
    return entry.firstElementChild.textContent;
  });
  assert.deepEqual(urls.slice().sort(), [...canonicals].sort());
} finally {
  sitemap.window.close();
}
assert.equal(
  await readFile(join(flexwrapOutput, 'robots.txt'), 'utf8'),
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
);
const shareImage = await readFile(join(flexwrapOutput, sharePath.slice(1)));
assert.equal(shareImage.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
assert.equal(shareImage.readUInt32BE(16), 1200);
assert.equal(shareImage.readUInt32BE(20), 630);
await readFile(join(flexwrapOutput, 'images/brand/flexwrap-logo.svg'));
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
  assert.equal(single(document, 'meta[name="robots"]', '404').content, 'noindex, follow');
  assert.equal(
    document.querySelector(
      'link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]',
    ),
    null,
  );
} finally {
  notFound.window.close();
}
console.log(
  `Verified SEO, JSON-LD and sitemap consistency for ${canonicals.size} FlexWrap pages, robots.txt, the Shrink Film redirect, and the non-indexable 404`,
);
