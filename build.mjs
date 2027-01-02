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
import { privacyPage } from './src/pages/privacy.mjs';
import { guidesIndex, guidePage } from './src/pages/guides.mjs';
import { notFound } from './src/pages/not-found.mjs';
import { brochure } from './src/pages/brochure.mjs';
import { ORIGIN } from './src/layout.mjs';
import { line, searchRecords } from './src/search.mjs';
import { walkHtml, translatable } from './src/i18n.mjs';
import { ta, keepEnglish } from './src/ta.mjs';
import { climbUrls, alternates, toggle, address, cleanLink, cleanLinks, TA } from './src/lang.mjs';

const here = dirname(fileURLToPath(import.meta.url));
// The browser tests build with a local SITE_ORIGIN, so they build somewhere
// else (SITE_DIST). They once shared dist/, and a dist/ left behind by a test
// run was uploaded by hand: the live site then named 127.0.0.1 as its address.
const dist = join(here, process.env.SITE_DIST || 'dist');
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
  ['privacy.html', privacyPage(), '0.3'],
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
  .flatMap(([path, , priority]) => [
    `  <url><loc>${address(ORIGIN, path)}</loc><lastmod>${built}</lastmod><priority>${priority}</priority></url>`,
    /* The Tamil twin of every page. It is a translation of the same content at
       its own address, not a duplicate to be hidden: the hreflang links in each
       page's head pair the two, and leaving the Tamil tree out of the sitemap
       would just make a crawler find it later and with less context. The
       priority is a notch under the English one only because the English pages
       are the ones the existing inbound links point at. */
    `  <url><loc>${address(ORIGIN, `${TA}/${path}`)}</loc><lastmod>${built}</lastmod><priority>${(Number(priority) - 0.1).toFixed(1)}</priority></url>`,
  ])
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
const llms = `# Ponnar Sankar Tractor Spares

> Authorised VST Shakti power tiller dealer and Gomadhi Engineering certified
> partner in Paramathi Velur, Namakkal, Tamil Nadu, India. Selling, servicing
> and stocking spares for farm machinery since 1988.

Five branches serve Namakkal, Tiruchirapalli and Karur districts:
Paramathi Velur (head office), Myalampatti, Manapaarai, Thuraiyur, Kulithalai.
Open Monday to Saturday, 9:00 AM to 7:00 PM. Closed Sundays.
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
].map(([label, path]) => `- [${label}](${address(ORIGIN, path)})`).join('\n')}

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
  const url = address(ORIGIN, path);
  // the Tamil copy's own path carries the ta/ prefix already; its alternates
  // are the same pair as the English page's, so they are keyed off the twin
  const plain = path.startsWith(`${TA}/`) ? path.slice(TA.length + 1) : path;
  return html.replace(
    '<meta property="og:type" content="website">',
    `<link rel="canonical" href="${url}">
${alternates(ORIGIN, plain)}
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">`,
  );
};

/* The Tamil twin of a page.
 *
 * The page functions are never told about language. A page is rendered once,
 * in English, and this turns that finished HTML into Tamil: every unit looked
 * up in the dictionary, the asset links lifted one level to climb out of /ta/,
 * and the document relabelled as Tamil so a browser hyphenates and a screen
 * reader pronounces it correctly.
 *
 * Whatever has no entry is counted and reported at the end. The page still
 * builds, carrying the English for that one line — a visible gap is more
 * useful than a missing page, and the count is what says how far this is
 * from finished. */
const missing = new Map();
function toTamil(html, path, depth) {
  const translated = walkHtml(html, (unit) => {
    if (ta[unit]) return ta[unit];
    if (keepEnglish.has(unit)) return unit;
    const e = missing.get(unit) || { n: 0, where: new Set() };
    e.n++; e.where.add(path);
    missing.set(unit, e);
    return unit;
  });
  return climbUrls(translated)
    .replace('<html lang="en">', '<html lang="ta">')
    /* Two placeholders, not one: the chip sits in the header bar and again at
       the foot of the mobile drawer. On a phone the header is tight enough
       that the chip is the smallest thing in it, and someone who has opened
       the menu to navigate is exactly the person who wants it. */
    .replaceAll('<!--LANG-->', toggle(TA, path, depth));
}

const depthOf = (path) => path.split('/').length - 1;

for (const [path, html] of pages) {
  const d = depthOf(path);
  await writeFile(
    join(dist, path),
    cleanLinks(withAddress(html, path).replaceAll('<!--LANG-->', toggle('en', path, d)), ORIGIN),
  );
  await mkdir(dirname(join(dist, TA, path)), { recursive: true });
  await writeFile(
    join(dist, TA, path),
    cleanLinks(withAddress(toTamil(html, path, d), `${TA}/${path}`), ORIGIN),
  );
}
// Served for any unknown path, so it is not in the sitemap and its links are
// resolved against the deploy's base path rather than the path that was typed.
await writeFile(join(dist, '404.html'), cleanLinks(notFound(new URL(ORIGIN + '/').pathname), ORIGIN));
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
const records = searchRecords.map(({ parts, ...r }) => ({ ...r, u: cleanLink(r.u) }));
await writeFile(join(dist, 'search.json'), JSON.stringify(records));

/* The Tamil tree's own index, at /ta/search.json.

   It is a separate file rather than a language field on the shared one because
   of how the panel finds it: the search UI reads data-base off the body both to
   fetch the index and to build the links in its results, and in the Tamil tree
   those two want opposite things — the index could live at the root, but the
   links must stay in Tamil. Rather than make one attribute mean two things, the
   Tamil pages keep data-base exactly as the English ones have it, and the index
   sits beside them.

   The English keywords are kept on every record. A farmer searching a Tamil
   page may well type "rotavator" or a model number in Latin script, since that
   is what is written on the machine, and dropping them would make the Tamil
   search strictly worse than the English one. */
const plainText = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&middot;/g, '·')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const searchTamil = (text) => {
  const key = text.replace(/&/g, '&amp;');
  const found = ta[key] ?? ta[text];
  if (found) return plainText(found);
  // running English with no translation is reported like any other gap
  if (/(?<![\w-])[a-z]{3,}(?![\w-])/.test(text) && !keepEnglish.has(text)) {
    const e = missing.get(text) || { n: 0, where: new Set() };
    e.n++; e.where.add('search.json');
    missing.set(text, e);
  }
  return text;
};
const taSearch = records.map((r, i) => {
  const { parts } = searchRecords[i];
  const out = {
    ...r,
    t: searchTamil(r.t),
    s: line(parts.map((p) => (/\w/.test(p) ? searchTamil(p) : p)).join('')),
    k: searchTamil(r.k),
  };
  /* fold the English title and subtitle into the keywords, so a query in
     either language still reaches the record */
  out.x = [r.x, r.t, r.s].filter(Boolean).join(' ');
  return out;
});
await writeFile(join(dist, TA, 'search.json'), JSON.stringify(taSearch));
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

/* What the Tamil pages could not find a translation for. Sorted by how many
   pages carry it, so the next thing to write is always the one that fixes the
   most pages. */
if (missing.size) {
  const total = [...missing.values()].reduce((t, e) => t + e.n, 0);
  const words = [...missing.keys()]
    .reduce((t, s) => t + s.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length, 0);
  console.log(`tamil: ${missing.size} units still in English (${words} words, ${total} placements)`);
  await writeFile(
    join(here, 'ta-missing.json'),
    JSON.stringify(
      [...missing.entries()]
        .sort((a, b) => b[1].where.size - a[1].where.size || b[1].n - a[1].n)
        .map(([s, e]) => ({ s, pages: e.where.size, uses: e.n })),
      null, 1,
    ),
  );
} else {
  console.log('tamil: complete');
}

console.log(`built site/dist — ${pages.length} pages, English and Tamil`);
