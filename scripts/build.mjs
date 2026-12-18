import { cp, copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');

await mkdir(output, { recursive: true });
for (const page of ['index.html', 'favicon.svg', 'history.html', 'liquid-glass.css', 'timey-mobile.jpg', 'timey-desktop.jpg']) {
  await copyFile(resolve(root, page), resolve(output, page));
  console.log(`Prepared ${page}`);
}

await cp(resolve(root, 'demo'), resolve(output, 'demo'), { recursive: true });
console.log('Prepared demo');
