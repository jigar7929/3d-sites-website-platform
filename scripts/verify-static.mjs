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
