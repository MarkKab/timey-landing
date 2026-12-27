import { cp, copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist');

await mkdir(output, { recursive: true });
for (const page of ['index.html', 'favicon.svg', 'history.html', 'liquid-glass.css', 'timey-mobile.jpg', 'timey-desktop.jpg', 'timey-desktop-1440.webp', 'timey-mobile-786.webp', 'timey-preview-en.jpg', 'timey-desktop-en.jpg', 'timey-desktop-en-1440.webp', 'timey-mobile-en.jpg', 'timey-mobile-en-786.webp', 'timey-desktop-be.jpg', 'timey-desktop-be-1440.webp', 'timey-mobile-be.jpg', 'timey-mobile-be-786.webp', 'robots.txt', 'sitemap.xml', '404.html', '_headers', '5e83801a276e3b57cd84e3be4d502ebc.txt']) {
  await copyFile(resolve(root, page), resolve(output, page));
  console.log(`Prepared ${page}`);
}

await cp(resolve(root, 'demo'), resolve(output, 'demo'), { recursive: true });
console.log('Prepared demo');

await cp(resolve(root, 'en'), resolve(output, 'en'), { recursive: true });
console.log('Prepared English pages');

await cp(resolve(root, 'be'), resolve(output, 'be'), { recursive: true });
console.log('Prepared Belarusian pages');
