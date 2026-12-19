// Generates the static site into dist/.
//
// Every page is written twice over: dist/*.html are standalone documents for
// real hosting, and dist/index.artifact.html is the same home page without the
// document skeleton, because the Claude artifact host supplies its own.
import { writeFile, mkdir, cp, rm, readdir, readFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products } from './src/data.mjs';
import { home } from './src/pages/home.mjs';
import { productsIndex, productPage } from './src/pages/products.mjs';
import { about } from './src/pages/about.mjs';
import { branchesPage, contact } from './src/pages/branches.mjs';
import { subsidyPage } from './src/pages/subsidy.mjs';
import { notFound } from './src/pages/not-found.mjs';
import { ORIGIN } from './src/layout.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
// ORIGIN comes from src/layout.mjs, which also writes it into og:image, so the
// sitemap, the canonical links and the share card cannot point at two places.
// Override when deploying elsewhere:
//   SITE_ORIGIN=https://ponnarsankartractors.com node build.mjs

const pages = [
  ['index.html', home('document'), '1.0'],
  ['products.html', productsIndex(), '0.9'],
  ['about.html', about(), '0.8'],
  ['branches.html', branchesPage(), '0.8'],
  ['subsidy.html', subsidyPage(), '0.8'],
  ['contact.html', contact(), '0.8'],
  ...products.map((p) => [`products/${p.slug}.html`, productPage(p), '0.9']),
];

// One date for the whole build: the pages all come out of the same sources,
// so a per-page date would claim a precision this generator does not have.
// SOURCE_DATE_EPOCH keeps a rebuild of an unchanged tree byte-identical.
const built = new Date(
  process.env.SOURCE_DATE_EPOCH ? Number(process.env.SOURCE_DATE_EPOCH) * 1000 : Date.now(),
)
  .toISOString()
  .slice(0, 10);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ([path, , priority]) =>
      `  <url><loc>${ORIGIN}/${path === 'index.html' ? '' : path}</loc><lastmod>${built}</lastmod><priority>${priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Sitemap: ${ORIGIN}/sitemap.xml
`;

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'products'), { recursive: true });

// Each page states its own address. The pages render before build.mjs pairs
// them with a path, so the two tags that need one are added here rather than
// threading the path through every page function.
const withAddress = (html, path) => {
  const url = `${ORIGIN}/${path === 'index.html' ? '' : path}`;
  return html.replace(
    '<meta property="og:type" content="website">',
    `<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">`,
  );
};

for (const [path, html] of pages) {
  await writeFile(join(dist, path), withAddress(html, path));
}
// Served for any unknown path, so it is not in the sitemap and its links are
// resolved against the deploy's base path rather than the path that was typed.
await writeFile(join(dist, '404.html'), notFound(new URL(ORIGIN + '/').pathname));
await writeFile(join(dist, 'index.artifact.html'), home('fragment'));
await writeFile(join(dist, 'sitemap.xml'), sitemap);
await writeFile(join(dist, 'robots.txt'), robots);
// fonts.py writes the @font-face rules from the files it actually produced, so
// the stylesheet cannot name a weight or filename that is not there
const fontFaces = await readFile(join(here, 'src', 'fonts.css'), 'utf8');
const stylesheet = await readFile(join(here, 'src', 'styles.css'), 'utf8');
await writeFile(join(dist, 'styles.css'), `${fontFaces}\n${stylesheet}`);
await cp(join(here, 'src', 'app.js'), join(dist, 'app.js'));
// Ship the resized variants, not the multi-megabyte sources they came from.
// A source with no variant is already small enough to serve as it is.
const assetsDir = join(here, 'assets');
const assetNames = new Set(await readdir(assetsDir));
const VARIANTS = [480, 720, 960, 1440];
const supersededBySmallerCopies = (name) => {
  const m = /^(.+)\.(?:webp|jpe?g|png)$/i.exec(name);
  return m ? VARIANTS.some((w) => assetNames.has(`${m[1]}-${w}.webp`)) : false;
};

await cp(assetsDir, join(dist, 'assets'), {
  recursive: true,
  filter: (src) => src === assetsDir || !supersededBySmallerCopies(basename(src)),
});

console.log(`built site/dist — ${pages.length} pages`);
