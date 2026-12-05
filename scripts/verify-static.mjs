import { readFile } from 'node:fs/promises';

const path = 'dist/starter-website/browser/index.html';
const html = await readFile(path, 'utf8');
for (const expected of ['<app-root', '<h1>Starter website</h1>', 'A foundation for your website.']) {
  if (!html.includes(expected)) {
    throw new Error(`Static HTML verification failed: ${path} does not contain ${expected}`);
  }
}
console.log(`Verified prerendered content in ${path}`);
