/** Verifies the built site in dist/. No dependencies; run it after build.mjs.
 *
 *     node build.mjs && node check.mjs
 *
 * This catches the kinds of breakage that otherwise deploy silently: a link or
 * image path that does not resolve, an image shipped at full size because
 * optimize.py was not re-run, a template that rendered "undefined", a page
 * missing from the sitemap. Exits non-zero on the first failing category so CI
 * can gate the deploy on it.
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join, normalize, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testimonials, products } from './src/data.mjs';

const dist = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const problems = [];
const fail = (page, msg) => problems.push(`${page}: ${msg}`);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const files = await walk(dist);
const present = new Set(files.map((f) => relative(dist, f).split('\\').join('/')));
const pages = [...present].filter((p) => p.endsWith('.html') && p !== 'index.artifact.html');

if (pages.length < 12) fail('build', `expected at least 12 pages, found ${pages.length}`);

/**
 * Resolve an href/src found on `page` to a path relative to dist.
 *
 * Root-relative refs resolve from dist, never from the page's directory, or a
 * nested page's "/assets/x.webp" would be looked for under products/. The 404
 * sets a <base> of the deploy root, so all of its refs are root-relative.
 */
const resolveRef = (page, ref) => {
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return '';
  const rootRelative = clean.startsWith('/') || page === '404.html';
  const dir = rootRelative ? '' : posix.dirname(page);
  const joined = posix.join(dir === '.' ? '' : dir, clean.replace(/^\//, ''));
  const path = normalize(joined).split('\\').join('/');
  // a link to a directory is served by its index.html
  if (path === '.' || path === './') return 'index.html';
  if (path.endsWith('/')) return path + 'index.html';
  // pages are linked without .html, the way the host serves them
  return posix.extname(path) ? path : path + '.html';
};

// 0. a local address anywhere means this build was made for a test or preview.
//    It went live once: canonical links, the sitemap and the share image all
//    named a machine nobody else can reach.
for (const f of present) {
  if (!/\.(html|xml|txt|json|js|css)$/.test(f)) continue;
  const local = /(127\.0\.0\.1|localhost|0\.0\.0\.0)(:\d+)?/.exec(await readFile(join(dist, f), 'utf8'));
  if (local) fail(f, `contains the local address ${local[0]} — rebuild with: node build.mjs`);
}

const attrs = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

for (const page of pages) {
  const raw = await readFile(join(dist, page), 'utf8');
  // the <base> tag's own href is not a link to check
  const html = raw.replace(/<base[^>]*>/g, '');
  const label = page;

  // 1. templates that rendered nothing useful, anywhere in the markup
  //    (scripts are excluded: JSON-LD and inline code may use these words)
  const prose = html.replace(/<script[\s\S]*?<\/script>/g, '');
  for (const bad of [/\bundefined\b/, /\bNaN\b/, /\[object Object\]/]) {
    if (bad.test(prose)) fail(label, `rendered ${String(bad)}`);
  }

  // 2. structure every page must have
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(label, `expected exactly one <h1>, found ${h1s}`);
  // The brochure is a print layout, not a page of the site: it has no header,
  // no menu and no footer by design, because none of them mean anything on a
  // printed sheet. Everything else here still applies to it — its links, its
  // images and its single <h1> are checked like any other page's.
  //
  //    Matched on the file name rather than the exact path, because the page
  //    now has a Tamil twin at ta/brochure.html and it is the same sheet.
  const isPrintSheet = /(^|\/)brochure\.html$/.test(page);
  if (!isPrintSheet && !html.includes('class="head-row')) fail(label, 'missing the header');
  if (!html.includes('class="foot')) fail(label, 'missing the footer');
  if (!/<title>[^<]{3,}<\/title>/.test(html)) fail(label, 'missing a real <title>');
  if (!/name="description" content="[^"]{30,}"/.test(html)) fail(label, 'missing a description');

  // 3. internal links resolve
  for (const href of attrs(html, /href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(href)) continue;
    const target = resolveRef(page, href);
    if (!target || target === '.') continue;
    if (!present.has(target)) fail(label, `dead link -> ${href}`);
  }

  // 4. images and every srcset candidate resolve
  for (const src of attrs(html, /<img[^>]+src="([^"]+)"/g)) {
    // an absolute URL belongs to another host: this checker only knows what is
    // in dist, and reporting every off-site image as missing would be noise
    if (!src || /^(https?:|data:)/.test(src)) continue;
    if (!present.has(resolveRef(page, src))) fail(label, `missing image -> ${src}`);
  }
  for (const set of attrs(html, /srcset="([^"]+)"/g)) {
    for (const candidate of set.split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (!present.has(resolveRef(page, url))) fail(label, `missing srcset file -> ${url}`);
    }
  }

  // 5. an <img> pointing at a source that has variants means optimize.py ran
  //    but the template bypassed img(), or ran after the build
  for (const src of attrs(html, /<img[^>]+src="([^"]+)"/g)) {
    const m = /([^/]+)\.(?:webp|jpe?g|png)$/i.exec(src || '');
    if (!m || /-(?:480|720|960|1440)$/.test(m[1])) continue;
    const hasVariant = [480, 720, 960, 1440].some((w) => present.has(`assets/${m[1]}-${w}.webp`));
    if (hasVariant) fail(label, `full-size image used while variants exist -> ${src}`);
  }

  // 6. srcset needs sizes, or the browser assumes 100vw
  const imgTags = html.match(/<img[^>]*>/g) || [];
  for (const tag of imgTags) {
    if (tag.includes('srcset=') && !tag.includes('sizes=')) fail(label, 'srcset without sizes');
  }
}

// 6b. an unbalanced comment in the stylesheet swallows or orphans rules, and
//     the browser recovers silently rather than erroring
const stylesheet = await readFile(join(dist, 'styles.css'), 'utf8');
const opens = (stylesheet.match(/\/\*/g) || []).length;
const closes = (stylesheet.match(/\*\//g) || []).length;
if (opens !== closes) fail('styles.css', `unbalanced comments: ${opens} /* against ${closes} */`);
if (stylesheet.split('{').length - 1 !== stylesheet.split('}').length - 1) {
  fail('styles.css', 'unbalanced braces');
}
for (const url of [...stylesheet.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].replace(/['"]/g, ''))) {
  if (/^(https?:|data:)/.test(url)) continue;
  if (!present.has(url)) fail('styles.css', `missing file referenced by url() -> ${url}`);
}

// 6c. the fonts are subset to the characters the site used when fonts.py last
//     ran; anything new would render as a blank box
const coverageFile = join(dist, 'assets', 'fonts', 'coverage.json');
try {
  const covered = new Set(JSON.parse(await readFile(coverageFile, 'utf8')).codepoints);
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', middot: '·',
    mdash: '—', ndash: '–', rarr: '→', larr: '←', times: '×',
    ldquo: '“', rdquo: '”', copy: '©', hellip: '…' };
  const missing = new Map();
  // app.js writes words onto the page too, and only its Tamil can be new
  const scripted = (await readFile(join(dist, 'app.js'), 'utf8')).replace(/[^\u0B80-\u0BFF]/g, '');
  for (const page of [...pages, 'app.js']) {
    const html = page === 'app.js' ? scripted : await readFile(join(dist, page), 'utf8');
    const text = html
      .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&([a-z]+);/gi, (m, name) => entities[name] ?? m)
      .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)));
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (code < 0x20 || covered.has(code)) continue;
      if (!missing.has(code)) missing.set(code, `${page} "${ch}" U+${code.toString(16).toUpperCase()}`);
    }
  }
  if (missing.size) {
    fail('fonts', `characters no subset covers (re-run fonts.py): ${[...missing.values()].slice(0, 6).join(', ')}`);
  }
} catch (err) {
  if (err.code === 'ENOENT') fail('fonts', 'assets/fonts/coverage.json is missing — run fonts.py');
  else throw err;
}

// 7. the 404 must carry a base, or it breaks when served from a deep path
const notFound = await readFile(join(dist, '404.html'), 'utf8');
if (!/<base href="[^"]+">/.test(notFound)) fail('404.html', 'missing <base>');

// 8. sitemap covers every page except the 404 and the artifact fragment
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
// The origin is configurable, so take it from the home entry and then require
// an exact one-to-one match with the pages — a loose "ends with /" test would
// accept a sitemap that had lost its home page.
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const home = locs.find((l) => l.endsWith('/'));
if (!home) {
  fail('sitemap.xml', 'has no entry for the home page');
} else {
  // Every page is listed twice: once in English and once as its Tamil twin
  // under /ta/. The twin is a translation at its own address, paired with the
  // English page by the hreflang links in both heads, so it belongs in the
  // sitemap — and a one-to-one match here is what stops a page being added to
  // one tree and forgotten in the other.
  const expected = new Set(
    pages
      .filter((p) => p !== '404.html')
      .map((p) => home + p.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')),
  );
  for (const want of expected) if (!locs.includes(want)) fail('sitemap.xml', `does not list ${want}`);
  for (const got of locs) if (!expected.has(got)) fail('sitemap.xml', `lists something unexpected: ${got}`);
}

// 9. the assets actually shipped should be variants, not the heavy sources
// the largest legitimate variant is around 150KB; a source slipping through
// would be 250KB and up
const MAX_ASSET_KB = 200;
/* The hero photographs are the one exception, and only at the widths that
   exist for them alone. They are drawn across the whole window rather than at
   300px, so the wide steps are genuinely larger files — and they go only to a
   screen wide or dense enough to use them. The ceiling is still low enough to
   catch what this check is really for: a hero SOURCE slipping through, which
   is 1.5MB and up. */
const MAX_HERO_KB = 600;
const heroVariant = /assets[\\/]hero-[^\\/]+-(?:1440|1920|2560)\.webp$/i;
const heavy = [];
for (const file of files.filter((f) => /assets[\\/][^\\/]+\.(webp|jpe?g|png)$/i.test(f))) {
  const { size } = await stat(file);
  const limit = heroVariant.test(file) ? MAX_HERO_KB : MAX_ASSET_KB;
  if (size > limit * 1024) heavy.push(`${relative(dist, file)} ${Math.round(size / 1024)}KB`);
}
if (heavy.length) fail('assets', `files over ${MAX_ASSET_KB}KB shipped: ${heavy.join(', ')}`);

// 10. a review names the machine it is about by product slug, and the picture
// beside it comes from that product. A slug that names nothing fails quietly
// — the review simply loses its picture — so it is checked here rather than
// being noticed one day on the live site.
const slugs = new Set(products.map((p) => p.slug));
for (const t of testimonials) {
  if (!t.machine) continue;
  if (!slugs.has(t.machine)) {
    fail('data.mjs', `the review from ${t.name} names machine "${t.machine}", which is no product`);
  }
}

// 11. no English sentence left on a Tamil page. The build counts strings with
// no translation, but a sentence put on the keep-as-English list by mistake is
// not counted, and one sat on the power tiller page that way. So this reads
// the finished pages: names and model numbers pass, running English does not.
for (const file of files.filter((f) => /^ta[\\/].*\.html$/.test(relative(dist, f)))) {
  const page = (await readFile(file, 'utf8')).replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
  const texts = [
    ...[...page.matchAll(/>([^<]+)</g)].map((m) => m[1]),
    ...[...page.matchAll(/\s(?:alt|title|aria-label|placeholder|data-title)="([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const text of new Set(texts)) {
    const t = text.replace(/&\w+;/g, ' ').trim();
    if (/[\u0B80-\u0BFF]/.test(t)) continue;
    // two ordinary lower-case words, or one among three or more words
    const plain = t.match(/(?<![\w./@-])[a-z]{3,}(?![\w./@-])/g) || [];
    if (plain.length >= 2 || (plain.length && t.split(/\s+/).length >= 3 && !/^[\d\s–-]+ton$/.test(t))) {
      fail(relative(dist, file), `English left on a Tamil page: "${t.slice(0, 80)}"`);
    }
  }
}

if (problems.length) {
  console.error(`check failed — ${problems.length} problem(s):\n`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`check passed — ${pages.length} pages, ${present.size} files, all links and images resolve`);
