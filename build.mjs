// Generates the static site into dist/.
//
// Every page is written twice over: dist/*.html are standalone documents for
// real hosting, and dist/index.artifact.html is the same home page without the
// document skeleton, because the Claude artifact host supplies its own.
import { writeFile, mkdir, cp, rm, readdir, readFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { products, guides } from './src/data.mjs';
import { home } from './src/pages/home.mjs';
import { productsIndex, productPage } from './src/pages/products.mjs';
import { about } from './src/pages/about.mjs';
import { branchesPage, contact } from './src/pages/branches.mjs';
import { subsidyPage } from './src/pages/subsidy.mjs';
import { guidesIndex, guidePage } from './src/pages/guides.mjs';
import { notFound } from './src/pages/not-found.mjs';
import { brochure } from './src/pages/brochure.mjs';
import { ORIGIN } from './src/layout.mjs';
import { searchRecords } from './src/search.mjs';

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
  ['guides.html', guidesIndex(), '0.8'],
  ['brochure.html', brochure(), '0.6'],
  ...products.map((p) => [`products/${p.slug}.html`, productPage(p), '0.9']),
  ...guides.map((g) => [`guides/${g.slug}.html`, guidePage(g), '0.7']),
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

// The assistants are named rather than left to the wildcard on purpose: a
// shop wants to be the answer when someone asks ChatGPT or Gemini where to
// buy a power tiller in Namakkal, and several of these crawlers read their
// own line before the wildcard. Nothing here is private.
const ASSISTANTS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',        // OpenAI
  'ClaudeBot', 'Claude-User', 'Claude-SearchBot',   // Anthropic
  'Google-Extended',                                // Gemini grounding
  'PerplexityBot', 'Perplexity-User',
  'Applebot', 'Applebot-Extended',
  'Bingbot', 'CCBot', 'meta-externalagent', 'Amazonbot', 'DuckAssistBot',
];
const robots = `User-agent: *
Allow: /

${ASSISTANTS.map((a) => `User-agent: ${a}\nAllow: /`).join('\n\n')}

Sitemap: ${ORIGIN}/sitemap.xml
`;

// A plain-text brief for the assistants that look for one. It repeats what
// the pages already say; it is a front door, not a second set of facts.
const llms = `# Ponnar Sankar Tractors

> Authorised VST Shakti power tiller dealer and Gomadhi Engineering certified
> partner in Paramathi Velur, Namakkal, Tamil Nadu, India. Selling, servicing
> and stocking spares for farm machinery since 1988.

Five branches serve Namakkal, Tiruchirapalli and Karur districts:
Paramathi Velur (head office), Myalampatti, Manapaarai, Thuraiyur, Kulithalai.
Open Monday to Saturday, 9:00 AM to 6:00 PM. Closed Sundays.
Phone +91 90423 50451 and +91 94434 24552. WhatsApp +91 93445 35277.

## What is sold
- Power tillers - VST Shakti 95 DI Ignito (9 HP), Kisan (12 HP), 130/135 DI Ultra (13 HP), 165 DI ES Power Plus (16 HP)
- Rotavator and tiller blades - Bull Agro Implements, Star Italy
- Round balers, rotavators and mulchers - Gomadhi Engineering
- Cultivators, ploughs, ridgers, tippers and water tankers - built in our own workshop
- Engine and transmission oils - Castrol, Servo

## Pages
${[
  ['Home and common questions', ''],
  ['All equipment ranges', 'products.html'],
  ['Power tillers', 'products/power-tiller.html'],
  ['Rotavator and tiller blades', 'products/blades.html'],
  ['Round balers', 'products/round-baler.html'],
  ['Rotavators', 'products/rotavator.html'],
  ['Cultivators and ploughs', 'products/cultivator.html'],
  ['Tippers', 'products/tipper.html'],
  ['Water tankers', 'products/water-tanker.html'],
  ['Mulchers', 'products/mulcher.html'],
  ['Buying guides and advice', 'guides.html'],
  ['Tamil Nadu farm machinery subsidy', 'subsidy.html'],
  ['Branch addresses and directions', 'branches.html'],
  ['About the business', 'about.html'],
  ['Contact', 'contact.html'],
].map(([label, path]) => `- [${label}](${ORIGIN}/${path})`).join('\n')}

## Notes
- Prices are quoted, not published: they move with model, attachments and subsidy.
- Blade fitment is decided by hole size and centre distance, not by rotavator brand.
- No standing is claimed for Bull Agro beyond stocking their blades.
`;

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'products'), { recursive: true });
await mkdir(join(dist, 'guides'), { recursive: true });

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
await writeFile(join(dist, 'robots.txt'), robots),
  writeFile(join(dist, 'llms.txt'), llms);
// fonts.py writes the @font-face rules from the files it actually produced, so
// the stylesheet cannot name a weight or filename that is not there
const fontFaces = await readFile(join(here, 'src', 'fonts.css'), 'utf8');
const stylesheet = await readFile(join(here, 'src', 'styles.css'), 'utf8');
await writeFile(join(dist, 'styles.css'), `${fontFaces}\n${stylesheet}`);
// The brochure is a print layout with its own stylesheet, so it links the font
// faces rather than carrying the whole site stylesheet in to get at them.
await writeFile(join(dist, 'fonts.css'), fontFaces);
// app.js and the search behaviour ship as one file, so adding search cost no
// second request. They are separate sources because they share nothing.
const appJs = await readFile(join(here, 'src', 'app.js'), 'utf8');
const searchJs = await readFile(join(here, 'src', 'search-ui.js'), 'utf8');
await writeFile(join(dist, 'app.js'), `${appJs}\n${searchJs}`);

// The index the panel fetches the first time it opens. It is written from the
// same data the pages are built from, so a result can never name a machine the
// site no longer sells.
await writeFile(join(dist, 'search.json'), JSON.stringify(searchRecords));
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
