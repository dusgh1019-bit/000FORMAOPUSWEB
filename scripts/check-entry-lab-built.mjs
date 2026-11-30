// Validate the actual emitted Astro HTML and real root/public assets (not just source templates).
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const dist = new URL('../apps/web/dist/', import.meta.url).pathname;
const families = [
  ['/', 'ROOT'], ['/grea/', 'GREA'], ['/parvus/', 'PARVUS'],
  ['/machina/', 'MACHINA'], ['/academia/history/', 'HISTORY'],
  ['/academia/cad/', 'CAD'], ['/about/', 'UTILITY'],
  ['/project/domus/', 'UTILITY'], ['/parvus/projects/', 'PARVUS']
];
let tested = 0;
for (const [path, family] of families) {
  const filename = join(dist, path.slice(1), 'index.html');
  if (!existsSync(filename)) throw new Error(`Missing actual Astro route ${filename}`);
  const html = readFileSync(filename, 'utf8');
  if (!html.includes(`data-fo-motion-family="${family}"`)) throw new Error(`SSR family missing: ${path} expected ${family}`);
  if (!html.includes('/page-entry-motion.css') || !html.includes('/page-entry-motion.js')) throw new Error(`Motion assets missing on ${path}`);
  if (!html.includes('fo-page-motion')) throw new Error(`Motion stage missing on ${path}`);
  tested++;
}
for (const filename of ['page-entry-motion.js', 'page-entry-motion.css', 'parvus-five-states-v2.html']) {
  const path = join(dist, filename);
  if (!existsSync(path)) throw new Error(`Missing public asset: ${path}`);
}
const parvus = readFileSync(join(dist, 'parvus', 'index.html'), 'utf8');
if (!parvus.includes('parvus-five-states-v2.html')) throw new Error('PARVUS FIVE STATES iframe missing in final output');
const root = readFileSync(join(dist, 'index.html'), 'utf8');
if (!root.includes('foIntroFrame') && !root.includes('data-fo-intro-frame')) throw new Error('Existing random intro disappeared');
console.log(`ENTRY LAB artifact integration PASS: ${tested} static Astro pages + 3 public assets + root intro / PARVUS five-states`);
