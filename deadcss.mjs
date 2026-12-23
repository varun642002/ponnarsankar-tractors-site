/* Which selectors in styles.css match nothing on any page the site builds.
 *
 *     node deadcss.mjs
 *
 * Coverage tools cannot answer this: they report a rule as unused when its
 * element simply was not hovered, or its media query did not apply, which is
 * most of the stylesheet most of the time. This asks a narrower question with
 * a trustworthy answer — does this selector match an element, anywhere, with
 * pseudo-classes and pseudo-elements stripped off so state does not matter.
 * A selector that matches nothing on any page is dead whatever the state.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const dist = 'dist';
const pages = [];
const walk = async (dir) => {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    if (e.isDirectory()) await walk(full);
    else if (e.name.endsWith('.html')) pages.push(full);
  }
};
await walk(dist);

const css = await readFile(join(dist, 'styles.css'), 'utf8');
// selectors are everything before a { that is not an at-rule or a declaration
const selectors = new Set();
for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(^|[}:;])\s*([^{}@][^{}]*?)\s*\{/g)) {
  for (const sel of m[2].split(',')) {
    const s = sel.trim();
    if (!s || s.startsWith('@') || s.includes(':root') || /^\d/.test(s) || s.includes('%')) continue;
    selectors.add(s);
  }
}

const probe = (s) =>
  s
    .replace(/::?[a-z-]+(\([^)]*\))?/g, '')   // :hover, ::after, :not(...)
    .replace(/\s+/g, ' ')
    .trim();

const browser = await chromium.launch();
const page = await browser.newPage();
const unmatched = new Map([...selectors].map((s) => [s, probe(s)]));

for (const file of pages) {
  await page.goto('file:///' + join(process.cwd(), file).replace(/\\/g, '/'));
  const list = [...unmatched.entries()];
  const hits = await page.evaluate(
    (pairs) => pairs.filter(([, p]) => { try { return p && document.querySelector(p); } catch { return true; } }).map(([s]) => s),
    list,
  );
  for (const s of hits) unmatched.delete(s);
  if (!unmatched.size) break;
}
await browser.close();

const dead = [...unmatched.keys()].filter((s) => probe(s));
console.log(`${selectors.size} selectors, ${dead.length} match nothing on any of ${pages.length} pages:\n`);
for (const s of dead.sort()) console.log('  ' + s);
