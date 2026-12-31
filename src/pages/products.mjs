import { business, products, countWord, waAbout, useCases, useCaseCount, branchCount } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, img, SIZES, ORIGIN, modelId } from '../layout.mjs';
import { badgeStrip, productCards, supportTiles, brandBlocks, specChips, breadcrumbSchema } from '../components.mjs';

/* -------------------------------------------------------- products index */

const rangeWord = countWord(products.length);

export function productsIndex() {
  const body = `${pageHead(0, {
    title: 'Our products',
    lede: `${rangeWord[0].toUpperCase()}${rangeWord.slice(1)} ranges of farm machinery, all stocked, demonstrated on your own land and serviced from the branch you bought them from.`,
    image: 'assets/hero-cultivator.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Products' }],
  })}

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Equipment range</p>
        <h2>Choose a range to see every model and its specifications</h2>
      </div>
      <p class="lede">We are authorised dealers for VST Tillers Tractors and Gomadhi Engineering, and we build the cultivators, tippers and tankers ourselves.</p>
    </div>
    ${productCards()}
  </div>
</section>

${useCases
  .map(
    (u) => `<section class="band band-tight" id="${u.slug}">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">${useCaseCount(u)} models</p>
        <h2>${esc(u.title)}</h2>
      </div>
      <p class="lede">${esc(u.body)}</p>
    </div>
    <div class="job-rows">${u.ranges
      .map((slug) => products.find((p) => p.slug === slug))
      .map(
        (p) => `<a class="job-row glass" href="products/${p.slug}.html">
  ${img(p.image, { cls: 'job-row-img', alt: esc(p.name), sizes: SIZES.thumb })}
  <div>
    <h3>${esc(p.name)}<span class="ta">${p.ta}</span></h3>
    <p>${esc(p.summary)}</p>
    ${specChips(p.models[0])}
  </div>
  <span class="pill-link">${p.models.length} model${p.models.length > 1 ? 's' : ''} &rarr;</span>
</a>`,
      )
      .join('\n')}</div>
  </div>
</section>`,
  )
  .join('\n')}

<section class="band" id="brands">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Who builds them</p>
        <h2>Two makers we are appointed by, and one workshop that is ours</h2>
      </div>
      <p class="lede">Knowing who built a machine tells you where its spares come from and who stands behind the warranty.</p>
    </div>
    ${brandBlocks()}
  </div>
</section>

<section class="band"><div class="wrap">${badgeStrip}</div></section>

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Support</p>
        <h2>Bought here, serviced here</h2>
      </div>
      <p class="lede">Every machine we sell is installed, demonstrated and serviced by the branch it came from.</p>
    </div>
    ${supportTiles}
  </div>
</section>

<section class="band">
  <div class="wrap">${enquiryPanel(0, 'Not sure which machine fits your land?')}</div>
</section>`;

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

  return `<section class="band band-soft" id="compare">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Side by side</p>
        <h2>Which one do you want?</h2>
      </div>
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
  const side = `<nav class="side glass" aria-label="Product ranges">
  <h2>All ranges</h2>
  ${products
    .map(
      (p) =>
        `<a href="${p.slug}.html"${p.slug === product.slug ? ' aria-current="page"' : ''}>${esc(p.name)}</a>`,
    )
    .join('\n')}
</nav>`;

  // A long range is a list to scan, not a page per part, so on a phone its
  // cards close up: a small picture, and no sentence the card above also says.
  const many = product.models.length > COMPARABLE.max;
  const rendered = product.models
    .map((m, i) => {
      const said = many && product.models.slice(0, i).some((o) => o.body === m.body);
      const specs = m.specs && m.specs.length
        ? `<dl class="spec-pills">${m.specs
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
        ? ((t) => `<div${m.variants ? ' class="sizes"' : ''}>
  <p class="num table-cap" style="margin-bottom:12px">${esc(t.caption)}</p>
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
      return `<article class="model glass${many ? ' model--part' : ''}" id="${modelId(m.name)}">
  ${m.image ? `<figure class="model-media">
    ${img(m.image, { alt: esc(m.name), sizes: many ? SIZES.part : SIZES.model, prefix: '../' })}
  </figure>` : ''}
  <div class="model-info">
    <div class="model-top">
      <h3>${esc(m.name)}</h3>
      <span class="maker">${esc(m.maker)}</span>
    </div>
    <p${said ? ' class="said"' : ''}>${esc(m.body)}</p>
    ${specs}
    ${features}
    ${table}
    <div class="cta-row" style="margin-top:4px">
      <a class="btn btn-amber" href="${waAbout(m.name)}" target="_blank" rel="noopener">Get price on WhatsApp</a>
      <a class="btn btn-glass model-enquire" href="../contact.html">Send an enquiry</a>
    </div>
  </div>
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
  ${inGroup.map((m) => cards.get(m)).join('\n')}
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

  const body = `${pageHead(1, {
    title: esc(product.name),
    lede: esc(product.intro),
    image: product.image,
    crumbs: [
      { label: 'Home', href: 'index.html' },
      { label: 'Products', href: 'index.html#equipment' },
      { label: product.name },
    ],
  })}

<section class="band">
  <div class="wrap product-layout">
    ${side}
    <div>
      <p class="eyebrow">${esc(product.maker)} &middot; ${product.models.length} model${product.models.length > 1 ? 's' : ''}</p>
      ${jump}
      ${groups}
    </div>
  </div>
</section>

${comparison(product)}

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Support</p>
        <h2>Bought here, serviced here</h2>
      </div>
      <p class="lede">Every machine we sell is installed, demonstrated and serviced by the branch it came from.</p>
    </div>
    ${supportTiles}
  </div>
</section>

<section class="band">
  <div class="wrap">${enquiryPanel(1, 'Ask about ' + esc(product.name).toLowerCase())}</div>
</section>`;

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
