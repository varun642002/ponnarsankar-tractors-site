/** The search index, and the markup for the panel that reads it.
 *
 * Everything here is derived from src/data.mjs. Nothing is typed in twice, so
 * a machine that is renamed or a guide that is dropped cannot leave a result
 * pointing at a page that no longer says what the result claims.
 *
 * The index is written to dist/search.json and fetched the first time someone
 * opens the panel, not on page load: a visitor who never searches pays nothing
 * for it. URLs are stored root-relative and the client prefixes them with the
 * page's own base, because the product and guide pages sit one level down.
 */
import { products, guides, faqs, branches, subsidy, districts, business } from './data.mjs';
import { modelId } from './layout.mjs';

/* A record is deliberately four short keys rather than readable names: the
   whole index ships to the browser, and at ~60 records the long names would
   be a third of the bytes.
     t  title, shown first
     s  the line under it
     u  where it goes, root-relative
     k  what kind of thing it is, shown as a chip
     x  words to match on that are not worth showing */
/* The line under a title is one line in the panel, so a lede written for a
   page is cut to something that fits rather than wrapping to five rows. */
export const line = (s) => {
  const text = String(s ?? '').trim();
  if (text.length <= 118) return text;
  const cut = text.slice(0, 118);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
};

/* `parts` never ships. It keeps the line's whole text, piece by piece, because
   the Tamil index has to translate it before it is cut to length. */
const rec = (t, s, u, k, x = '', parts = [s]) => ({ t, s: line(s), u, k, ...(x ? { x } : {}), parts });

/* ------------------------------------------------------------ the pages */
const pages = [
  rec('Home', business.tagline, 'index.html', 'Page'),
  rec(
    'Products',
    `All ${products.length} ranges, from power tillers to rotavator blades`,
    'products.html',
    'Page',
    'machines equipment implements catalogue',
  ),
  rec('About us', `The shop, the makers we carry and how we work`, 'about.html', 'Page', 'history story customer films reviews videos'),
  rec(
    'Branches',
    `All ${branches.length} branches with addresses and directions`,
    'branches.html',
    'Page',
    `shops showrooms where ${districts.join(' ')}`,
  ),
  rec('Advice', 'Guides written from the figures on our own product pages', 'guides.html', 'Page', 'help how to choose'),
  rec('Subsidy', subsidy.lede ?? 'The Tamil Nadu farm machinery subsidy, and what it asks for', 'subsidy.html', 'Page', 'government scheme மானியம் maaniyam'),
  rec('Privacy policy', 'What we collect, why, and how to have it deleted', 'privacy.html', 'Page', 'data personal delete தனியுரிமை'),
  rec('Contact', 'Phone, WhatsApp and the enquiry form', 'contact.html', 'Page', 'call enquiry quote email'),
];

/* --------------------------------------------------------- the machines */
/* Each range, then every machine inside it. A visitor searching "165" or
   "round baler" wants the machine, not the range it happens to live in, so
   the machine is indexed in its own right and deep-links to its card. */
const ranges = products.map((p) =>
  rec(p.name, p.summary, `products/${p.slug}.html`, 'Range', `${p.maker} ${p.ta}`),
);

/* The line under a machine's name has to tell it apart from its siblings. The
   first specification is usually the wrong one for that: every blade on the
   blades page is headed "Fits — Rotary tillers and rotavators", so seven
   results would read identically. So pick the specification that takes the
   most different values across the range — thickness on the blades page,
   engine size on the power tillers — which is by definition the one that
   tells them apart. */
const tellingSpec = (p) => {
  const keys = p.models[0]?.specs?.map(([k]) => k) ?? [];
  let best = keys[0];
  let spread = 0;
  for (const key of keys) {
    const values = p.models.map((m) => (m.specs ?? []).find(([k]) => k === key)?.[1]);
    const distinct = new Set(values.filter(Boolean)).size;
    if (distinct > spread) { spread = distinct; best = key; }
  }
  return best;
};

const models = products.flatMap((p) => {
  const key = tellingSpec(p);
  return p.models.map((m) => {
    const spec = (m.specs ?? []).find(([k]) => k === key) ?? (m.specs ?? [])[0];
    return rec(
      m.name,
      spec ? `${p.name} · ${spec[0]} ${spec[1]}` : p.name,
      `products/${p.slug}.html#${modelId(m.name)}`,
      'Machine',
      [
        m.maker ?? p.maker,
        p.name,
        // every specification value, so "9 HP" or "12.5 mm" finds the machine
        ...(m.specs ?? []).flat(),
        // and every variant's own name, where a machine has them
        // a variant is a row of named sizes; every value goes in, so a search
        // for "14.5 mm" or "56.5" lands on the blade that is actually that size
        ...(m.variants ?? []).map((v) => Object.values(v).join(' ')),
      ]
        .filter(Boolean)
        .join(' '),
      spec ? [p.name, ' · ', spec[0], ' ', spec[1]] : [p.name],
    );
  });
});

/* ----------------------------------------------------------- the guides */
const guideRecords = guides.map((g) =>
  rec(g.title, g.lede, `guides/${g.slug}.html`, 'Guide', g.seoTitle),
);

/* ---------------------------------------------------------- the answers */
/* The questions point at the home page's FAQ rather than a page of their own,
   because that is where the answer is written. */
const faqRecords = faqs.map((f) => rec(f.q, f.a, 'index.html#faq', 'Question'));

/* --------------------------------------------------------- the branches */
const branchRecords = branches.map((b) =>
  rec(b.name, b.address.join(', '), 'branches.html', 'Branch', b.phones.map((t) => t.display).join(' '),
    // the pages set an address over two lines, and that is how it is translated
    [b.address.join(',<br>')]),
);

export const searchRecords = [
  ...pages,
  ...ranges,
  ...models,
  ...guideRecords,
  ...faqRecords,
  ...branchRecords,
];
