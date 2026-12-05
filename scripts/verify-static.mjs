import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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

const flexwrapPath = 'dist/flexwrap-solution/browser/index.html';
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
  landingPage.querySelector('#contact address')?.textContent ?? '',
  /Ahmedabad, Gujarat 382345/,
);
assert.ok(landingPage.querySelector('a[href="https://wa.me/919624425349"]'));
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
