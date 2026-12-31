// Minimal static server for site/dist, for local preview only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), process.env.SITE_DIST || 'dist');
const port = Number(process.env.PORT || 4321);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  // without this an <img src="*.svg"> is served as a download and the browser
  // refuses to decode it, which is exactly how the header emblem broke
  '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(root, normalize(path));
  if (!file.startsWith(root)) {
    res.writeHead(403).end('forbidden');
    return;
  }
  try {
    // as the host does it: /about is about.html, /ta/ is ta/index.html
    const found = path.endsWith('/') ? join(file, 'index.html') : extname(file) ? file : `${file}.html`;
    const body = await readFile(found);
    res.writeHead(200, { 'content-type': types[extname(found)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    // Match the host: unknown paths get 404.html with a 404 status.
    try {
      const page = await readFile(join(root, '404.html'));
      res.writeHead(404, { 'content-type': types['.html'] });
      res.end(page);
    } catch {
      res.writeHead(404).end('not found');
    }
  }
}).listen(port, () => console.log(`site on http://localhost:${port}`));
