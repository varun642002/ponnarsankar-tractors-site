import { business, guides, products } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, ORIGIN, SIZES } from '../layout.mjs';
import { localBusiness, breadcrumbSchema, rangeBlock } from '../components.mjs';

/* Advice pages. These exist because the questions they answer are the ones
   asked at the counter every week, and because a farmer searching for "which
   rotavator blade fits" currently finds everyone's catalogue and nobody's
   answer. Each guide is its own page with its own URL: a guide folded into
   another page cannot be found, linked or quoted on its own. */

const guideList = (list, prefix = '') => `<ul class="s-guides">${list
  .map((g) => `<li class="s-guide"><h3><a href="${prefix}guides/${g.slug}.html">${esc(g.title)}</a></h3><p>${esc(g.lede)}</p></li>`)
  .join('\n')}</ul>`;

/* ------------------------------------------------------------ the index */

export function guidesIndex() {
  const body = `${pageHead(0, {
    title: 'Advice from the counter',
    lede: 'What we end up explaining in person, written down. Every figure here is one we publish on a product page \u2014 where there is no figure, the guide says so rather than inventing one.',
    image: 'assets/hero-tiller.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Advice' }],
    cls: 'a-head',
  })}

<div class="home">
<section class="h-band">
  <div class="wrap">
    <div class="h-head">
      <h2>Work out what you need before you spend</h2>
      <p class="lede">None of this is a sales pitch. Two of these guides will talk you out of a purchase if it is the wrong one.</p>
    </div>
    ${guideList(guides)}
  </div>
</section>

<section class="h-band h-tint">
  <div class="wrap">${enquiryPanel(0, 'Tell us the land and the crop, and we will tell you the machine')}</div>
</section>
</div>`;

  return shell({
    current: 'guides',
    title: 'Farm Machinery Advice & Buying Guides | Ponnar Sankar',
    description:
      'How to choose a power tiller, which rotavator blade fits, and what size rotavator your tractor pulls. Practical guides from a Namakkal dealer.',
    jsonLd: [
      localBusiness,
      breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Advice' }]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Farm machinery buying guides',
        itemListElement: guides.map((g, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: g.title,
          url: `${ORIGIN}/guides/${g.slug}.html`,
        })),
      },
    ],
    body,
  });
}

/* ----------------------------------------------------------- one guide */

export function guidePage(guide) {
  const sections = guide.sections
    .map((s, i) => {
      const paras = (s.p || []).map((t) => `<p>${esc(t)}</p>`);
      const list = s.list
        ? `<ul class="guide-list">${s.list.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
        : '';
      // the list belongs to the paragraph that introduces it; what follows
      // refers back to "those lists"
      if (list) paras.splice(1, 0, list);
      const table = s.table
        ? `<div class="fold g-table"><div class="table-scroll" role="region" aria-label="${esc(s.h)}, scroll sideways for more" tabindex="0">
    ${/* roles spelled out: a phone lays these rows out as a grid */ ''}<table role="table">
      <thead role="rowgroup"><tr role="row">${s.table.head.map((h) => `<th role="columnheader">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${s.table.rows
        .map((r) => `<tr role="row">${r.map((c) => `<td role="cell">${esc(c)}</td>`).join('')}</tr>`)
        .join('\n')}</tbody>
    </table>
  </div></div>
  ${s.table.note ? `<p class="g-note">${esc(s.table.note)}</p>` : ''}`
        : '';
      return `<section class="guide-section" id="part-${i + 1}">
  <h2>${esc(s.h)}</h2>
  ${paras.join('\n')}
  ${table}
</section>`;
    })
    .join('\n');

  const contents = `<nav class="g-contents" aria-labelledby="g-contents-title">
  <p id="g-contents-title">In this guide</p>
  <ol>${guide.sections.map((s, i) => `<li><a href="#part-${i + 1}">${esc(s.h)}</a></li>`).join('\n')}</ol>
</nav>`;

  // A guide that gives no way to act on it wastes the reader's time, so each
  // one ends at the ranges it was actually about.
  const related = guide.related.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);
  const banner = guide.related[0] === 'power-tiller' ? 'tiller' : 'cultivator';

  const body = `${pageHead(1, {
    title: esc(guide.title),
    lede: esc(guide.lede),
    image: `assets/hero-${banner}.webp`,
    crumbs: [
      { label: 'Home', href: 'index.html' },
      { label: 'Advice', href: 'guides.html' },
      { label: 'This guide' },
    ],
    cls: 'a-head g-head',
  })}

<div class="home">
<section class="h-band">
  <div class="wrap g-layout">
    ${contents}
    <div class="g-text">
      ${sections}
      <p class="guide-source">${esc(guide.source)}</p>
    </div>
  </div>
</section>

<section class="h-band h-tint">
  <div class="wrap">
    <h2 class="g-title">What this guide is about</h2>
    <div class="guide-related${related.length > 1 ? ' p-ranges' : ''} p-ranges--${related.length}">${related
      .map((p) => rangeBlock(p, { sizes: related.length < 3 ? SIZES.rangeWide : SIZES.rangeThird, prefix: '../' }))
      .join('\n')}</div>
  </div>
</section>

<section class="h-band g-more">
  <div class="wrap">
    <h2 class="g-title">Other things worth knowing first</h2>
    ${guideList(guides.filter((g) => g.slug !== guide.slug), '../')}
  </div>
</section>

<section class="h-band g-ask">
  <div class="wrap">${enquiryPanel(1, 'Tell us the land and the crop')}</div>
</section>
</div>`;

  return shell({
    depth: 1,
    current: 'guides',
    title: `${guide.seoTitle} | Ponnar Sankar`,
    description: guide.seoDescription,
    jsonLd: [
      breadcrumbSchema(
        [
          { label: 'Home', href: 'index.html' },
          { label: 'Advice', href: 'guides.html' },
          { label: guide.title },
        ],
        1,
      ),
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.lede,
        articleSection: 'Farm machinery advice',
        author: { '@type': 'Organization', name: business.name },
        publisher: { '@type': 'Organization', name: business.name },
        mainEntityOfPage: `${ORIGIN}/guides/${guide.slug}.html`,
      },
    ],
    body,
  });
}
