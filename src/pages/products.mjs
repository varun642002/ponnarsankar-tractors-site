import { business, products, countWord, waAbout, useCases, useCaseCount, branchCount, support } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, img, SIZES, ORIGIN, modelId } from '../layout.mjs';
import { rangeBlock, makerList, breadcrumbSchema } from '../components.mjs';
import { icon } from '../icons.mjs';

/* -------------------------------------------------------- products index */

const rangeWord = countWord(products.length);

const bySlug = (slug) => products.find((p) => p.slug === slug);

export function productsIndex() {
  const blades = bySlug('blades');
  const body = `${pageHead(0, {
    title: 'Our products',
    lede: `${rangeWord[0].toUpperCase()}${rangeWord.slice(1)} ranges of farm machinery, all stocked, demonstrated on your own land and serviced from the branch you bought them from.`,
    image: 'assets/hero-cultivator.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Products' }],
    cls: 'a-head',
  })}

<div class="home">
<nav class="p-jump on-dark" aria-label="Jump to a kind of work">
  <div class="wrap">${useCases.map((u) => `<a href="#${u.slug}">${esc(u.title)}</a>`).join('\n')}
    <a href="#${blades.slug}">${esc(blades.name)}</a></div>
</nav>

${useCases
  .map(
    (u, i) => `<section class="h-band${i % 2 ? ' h-tint' : ''}" id="${u.slug}">
  <div class="wrap">
    <div class="h-head">
      <h2>${esc(u.title)}</h2>
      <div><p class="lede">${esc(u.body)}</p><p class="p-count">${useCaseCount(u)} models</p></div>
    </div>
    <div class="p-ranges p-ranges--${u.ranges.length}">${u.ranges
      .map((slug) => rangeBlock(bySlug(slug), { sizes: u.ranges.length < 3 ? SIZES.rangeWide : SIZES.rangeThird }))
      .join('\n')}</div>
  </div>
</section>`,
  )
  .join('\n')}

<section class="h-band h-tint" id="${blades.slug}">
  <div class="wrap p-ranges--1">${rangeBlock(blades, { level: 2, sizes: SIZES.rangeWide })}</div>
</section>

<section class="h-band" id="brands">
  <div class="wrap">
    <div class="h-head">
      <h2>Two makers we are appointed by, and one workshop that is ours</h2>
      <p class="lede">Knowing who built a machine tells you where its spares come from and who stands behind the warranty.</p>
    </div>
    ${makerList({ links: true })}
  </div>
</section>

<section class="h-care p-support on-dark">
  ${img('assets/hero-tiller.webp', { cls: 'h-care-img', alt: '', sizes: SIZES.half })}
  <div class="h-care-copy">
    <h2>Bought here, serviced here</h2>
    <ul>${support.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('\n')}</ul>
  </div>
</section>

<section class="h-band">
  <div class="wrap">${enquiryPanel(0, 'Not sure which machine fits your land?')}</div>
</section>
</div>`;

  return shell({
    current: 'products',
    title: 'Power Tillers, Rotavators, Balers & Tippers | Namakkal',
    description:
      'Power tillers, rotavators, round balers, cultivators, tippers, tankers, mulchers and blades. Authorised VST and Gomadhi dealer in Namakkal.',
    jsonLd: [breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Products' }]), {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Farm machinery ranges',
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        url: `${ORIGIN}/products/${p.slug}.html`,
      })),
    }],
    body,
  });
}
/* -------------------------------------------------------- product detail */

/* ------------------------------------------------- side by side */

/* A range page lists its machines one under another, which answers "what is
 * this one?" but not "which of these do I want?" — for that a buyer has to
 * scroll up and down holding four engine sizes in their head. This puts the
 * published figures in one table instead.
 *
 * Two rules it follows, because a comparison table lies easily:
 *
 *  - Rows where every machine says the same thing are not what a buyer is
 *    looking for, so the ones that actually separate the machines come first,
 *    under their own heading. The shared ones follow, still shown, because
 *    "they all have this" is an answer too.
 *  - A blank cell in a table reads as "this machine does not have it". We do
 *    not know that; we know we have not published a figure. Those cells say
 *    "not listed", and the note under the table says what that means.
 *
 * Blades are left out by the upper bound: fourteen columns is not a table
 * anyone can read, and each blade already carries its own size chart, which
 * is the comparison.
 */
const COMPARABLE = { min: 2, max: 6 };

const comparison = (product) => {
  const models = product.models;
  if (models.length < COMPARABLE.min || models.length > COMPARABLE.max) return '';

  const valueOf = (m, key) => (m.specs || []).find(([k]) => k === key)?.[1] ?? null;
  const keys = [...new Set(models.flatMap((m) => (m.specs || []).map(([k]) => k)))];
  if (!keys.length) return '';

  const rows = keys.map((key) => {
    const values = models.map((m) => valueOf(m, key));
    const given = values.filter(Boolean);
    return { key, values, differs: new Set(given).size > 1 || given.length !== values.length };
  });

  const differing = rows.filter((r) => r.differs);
  const shared = rows.filter((r) => !r.differs);
  if (!differing.length) return '';

  const anyMissing = rows.some((r) => r.values.some((v) => !v));

  const group = (list, heading) =>
    list.length
      ? `<tr class="cmp-split"><th scope="rowgroup" colspan="${models.length + 1}">${heading}</th></tr>
      ${list
        .map(
          (r) => `<tr>
        <th scope="row">${esc(r.key)}</th>
        ${r.values
          .map((v) => (v ? `<td>${esc(v)}</td>` : '<td class="cmp-none">Not listed</td>'))
          .join('')}
      </tr>`,
        )
        .join('\n')}`
      : '';

  return `<section class="h-band h-tint" id="compare">
  <div class="wrap">
    <div class="h-head">
      <h2>Which one do you want?</h2>
      <p class="lede">The same figures as above, in one table, with the ones that actually
      separate these machines first.</p>
    </div>
    <div class="table-scroll cmp-scroll" role="region"
      aria-label="${esc(product.name)} compared, scroll sideways for more" tabindex="0">
      <table class="cmp">
        <caption class="sr-only">${esc(product.name)}: ${models.length} models compared on their published specifications</caption>
        <thead>
          <tr>
            <th scope="col">Specification</th>
            ${models
              .map((m) => `<th scope="col"><a href="#${modelId(m.name)}">${esc(m.name)}</a></th>`)
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${group(differing, 'Where they differ')}
          ${group(shared, 'The same across the range')}
        </tbody>
      </table>
    </div>
    <p class="note" style="margin-top:12px">${
      anyMissing
        ? '\u201cNot listed\u201d means we have not published that figure for that model, not that the machine lacks it \u2014 ask at the counter and we will check it against the maker\u2019s own sheet. '
        : ''
    }Figures as the makers publish them.</p>
  </div>
</section>`;
};

export function productPage(product) {
  const ranges = `<nav class="p-jump m-ranges on-dark" aria-label="Product ranges">
  <div class="wrap">${products
    .map(
      (p) =>
        `<a href="${p.slug}.html"${p.slug === product.slug ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`,
    )
    .join('\n')}</div>
</nav>`;

  // A long range is a list to scan, not a page per part, so its entries close
  // up: a small picture beside the name, and a sentence shared by several of
  // them is said once over the group instead of on each.
  const many = product.models.length > COMPARABLE.max;
  const rendered = product.models
    .map((m) => {
      const said = many && product.models.filter((o) => o.body === m.body).length > 1;
      const specs = m.specs && m.specs.length
        ? `<dl class="m-specs">${m.specs
            .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
            .join('\n')}</dl>`
        : `<p class="on-request">Specifications for this model on request — call the branch or send an enquiry.</p>`;

      const features = m.features
        ? `<ul class="checks">${m.features.map((f) => `<li>${esc(f)}</li>`).join('\n')}</ul>`
        : '';

      // A blade comes in sizes, and the size is the whole question: hole and
      // centre distance decide whether it bolts to your machine. The variants
      // go through the same table the other ranges use rather than a second
      // one of their own. Figures as Bull Agro publish them.
      const variants = m.variants
        ? {
            caption: `${m.name} \u2014 sizes we can supply`,
            head: ['Size', 'Type', 'Thickness', 'Hole', 'Centre distance', 'Weight'],
            rows: m.variants.map((v) => [
              v.name,
              v.type,
              v.thickness || '\u2014',
              v.hole || '\u2014',
              v.centre || '\u2014',
              v.weight || '\u2014',
            ]),
          }
        : null;

      const table = (m.table || variants)
        ? ((t) => `<div class="fold${m.variants ? ' sizes' : ''}">
  <p class="table-cap">${esc(t.caption)}</p>
  <div class="table-scroll" role="region" aria-label="${esc(t.caption)}, scroll sideways for more" tabindex="0">
    ${/* roles spelled out: a phone lays these rows out as a grid, and some
          screen readers stop calling it a table once display changes */ ''}<table role="table">
      <thead role="rowgroup"><tr role="row">${t.head.map((h) => `<th role="columnheader">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${t.rows
        .map((r) => `<tr role="row">${r.map((c) => `<td role="cell">${esc(c)}</td>`).join('')}</tr>`)
        .join('\n')}</tbody>
    </table>
  </div>
  ${t.note ? `<p class="note" style="margin-top:10px">${esc(t.note)}</p>` : ''}
</div>`)(m.table || variants)
        : '';

      // The id is what site search deep-links to, so it comes from the shared
      // modelId rule rather than being spelled out again here.
      return `<article class="model${many ? ' model--part' : ''}" id="${modelId(m.name)}">
  ${m.image ? `<figure class="model-media">
    ${img(m.image, { alt: esc(m.name), sizes: many ? SIZES.part : SIZES.model, prefix: '../' })}
  </figure>` : ''}
  <div class="model-info">
    <div class="model-top">
      <h3>${esc(m.name)}</h3>
      ${m.maker === product.maker ? '' : `<p class="maker">${esc(m.maker)}</p>`}
    </div>
    <p${said ? ' class="said"' : ''}>${esc(m.body)}</p>
    ${specs}
    ${features}
    ${many ? table : ''}
    <div class="cta-row">
      <a class="btn btn-amber" href="${waAbout(m.name)}" target="_blank" rel="noopener">${icon('whatsapp')}Get price on WhatsApp</a>
      ${many ? '' : '<a class="m-enquire" href="#enquiry">Send an enquiry</a>'}
    </div>
  </div>
  ${many ? '' : table}
</article>`;
    });
  // keyed by the model object so a group can pull its own cards back out
  const cards = new Map(product.models.map((m, i) => [m, rendered[i]]));
  const models = rendered.join('\n');

  // A range whose models fit different machines is worth splitting up: with
  // fourteen blades in one column, a farmer with a power tiller has to read
  // past nine rotavator blades to reach his. Ranges whose models all fit the
  // same thing are left as one list, with no heading to read past.
  const fitOf = (m) => (m.specs || []).find(([k]) => k === 'Fits')?.[1] || '';
  const order = [...new Set(product.models.map(fitOf))];
  const grouped = order.length > 1 && order.every(Boolean);
  const groups =
    grouped
      ? order
          .map((fit, n) => {
            const inGroup = product.models.filter((m) => fitOf(m) === fit);
            return `<section class="model-group" id="fits-${n + 1}">
  <h2 class="group-head">${esc(fit)}<span>${inGroup.length} ${inGroup.length > 1 ? 'blades' : 'blade'}</span></h2>
  ${[...new Set(inGroup.map((m) => m.body))]
    .filter((body) => product.models.filter((m) => m.body === body).length > 1)
    .map((body) => `<p class="group-note">${esc(body)}</p>`)
    .join('')}
  <div class="m-parts">${inGroup.map((m) => cards.get(m)).join('\n')}</div>
</section>`;
          })
          .join('\n')
      : models;
  // straight to your own machine, instead of past everyone else's blades
  const jump = grouped
    ? `<nav class="jump" aria-label="Blades by machine">${order
        .map((fit, n) => `<a class="pill-link" href="#fits-${n + 1}">${esc(fit)}</a>`)
        .join('')}</nav>
      <p class="note jump-note">Figures as published by Bull Agro Implements. Bring the old blade or the machine model to the counter and we will check the fit against it.</p>`
    : '';

  // The makers' photographs are cut-outs, too small and too bare to fill a
  // banner, so a page opens on the field its machine works in.
  const banner = { 'power-tiller': 'tiller', 'round-baler': 'baler' }[product.slug] ?? 'cultivator';
  const compared = comparison(product);

  const body = `${pageHead(1, {
    title: esc(product.name),
    lede: esc(product.intro),
    image: `assets/hero-${banner}.webp`,
    crumbs: [
      { label: 'Home', href: 'index.html' },
      { label: 'Products', href: 'products.html' },
      { label: product.name },
    ],
    cls: 'a-head m-head',
  })}

<div class="home">
${ranges}

<section class="h-band m-list">
  <div class="wrap">
    <div class="m-top">
      <h2>${esc(product.maker)} &middot; ${product.models.length} model${product.models.length > 1 ? 's' : ''}</h2>
      ${compared ? '<a href="#compare">Side by side</a>' : ''}
    </div>
    ${jump}
    ${groups}
  </div>
</section>

${compared}

<section class="h-care p-support on-dark">
  ${img(`assets/hero-${banner === 'tiller' ? 'baler' : 'tiller'}.webp`, { cls: 'h-care-img', alt: '', sizes: SIZES.half, prefix: '../' })}
  <div class="h-care-copy">
    <h2>Bought here, serviced here</h2>
    <ul>${support.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('\n')}</ul>
  </div>
</section>

<section class="h-band">
  <div class="wrap">${enquiryPanel(1, 'Ask about ' + esc(product.name).toLowerCase())}</div>
</section>
</div>`;

  return shell({
    depth: 1,
    current: 'products',
    title: `${product.name} in Namakkal & Trichy | Ponnar Sankar`,
    description: `${product.name} from ${product.maker} in Namakkal, Trichy and Karur. ${product.models.length} model${product.models.length > 1 ? 's' : ''} stocked at all ${branchCount} branches, with spares and service.`,
    jsonLd: [
      breadcrumbSchema(
        [
          { label: 'Home', href: 'index.html' },
          { label: 'Products', href: 'products.html' },
          { label: product.name },
        ],
        1,
      ),
      {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: product.name,
      itemListElement: product.models.map((m, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Product', name: m.name, brand: m.maker, description: m.body },
      })),
      }],
    body,
  });
}
