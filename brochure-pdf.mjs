/* Render the brochure to a PDF the shop can email, print or hand out.
 *
 *     node brochure-pdf.mjs
 *
 * Run it after changing brochure.mjs or any figure it prints, and commit the
 * PDF it writes. It is NOT part of `node build.mjs`: the build is plain Node
 * with no dependencies and runs in CI, while this needs a real browser engine
 * to lay out millimetres and embed the fonts. Keeping them apart is what lets
 * the deploy stay dependency-free.
 *
 * The PDF is written into assets/ rather than straight into dist/, because
 * build.mjs copies assets/ and wipes dist/ — a file written only to dist/
 * would vanish on the next build.
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
const out = join(here, 'assets', 'ponnar-sankar-brochure.pdf');

const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

// A tiny static server of its own, so rendering does not depend on the dev
// server already running, and so the PDF is made from what build.mjs wrote.
const server = createServer(async (req, res) => {
  const path = join(dist, decodeURIComponent(req.url.split('?')[0]));
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/brochure.html`, { waitUntil: 'networkidle' });
// every photograph has to be decoded before the page is laid out for print,
// or a sheet comes out with an empty box where a machine should be
await page.evaluate(() =>
  Promise.all(
    [...document.images].map((i) => (i.complete ? null : i.decode().catch(() => null))),
  ),
);
// the site's address is printed on every sheet; a preview build would print its own
if (/127\.0\.0\.1|localhost/.test(await page.evaluate(() => document.body.innerText))) {
  await browser.close();
  server.close();
  throw new Error('dist/ was built with a local address. Run: node build.mjs');
}
await page.emulateMedia({ media: 'print' });
await page.pdf({
  path: out,
  format: 'A4',
  printBackground: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
});
await browser.close();
server.close();

// No copy into dist/: build.mjs wipes that directory and copies assets/ into
// it, so assets/ is the only place the file survives a build.

const { size } = await stat(out);
console.log(`wrote assets/ponnar-sankar-brochure.pdf — ${(size / 1024).toFixed(0)}KB`);
