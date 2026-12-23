import { business, guides, products, branchCount } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, ORIGIN } from '../layout.mjs';
import { localBusiness, breadcrumbSchema } from '../components.mjs';

/* Advice pages. These exist because the questions they answer are the ones
   asked at the counter every week, and because a farmer searching for "which
   rotavator blade fits" currently finds everyone's catalogue and nobody's
   answer. Each guide is its own page with its own URL: a guide folded into
   another page cannot be found, linked or quoted on its own. */

const card = (g, depth) => {
  const p = depth ? '../'.repeat(depth) : '';
  return `<article class="guide-card glass">
  <h3><a href="${p}guides/${g.slug}.html">${esc(g.title)}</a></h3>
  <p>${esc(g.lede)}</p>
  <p class="guide-meta">${g.sections.length} parts \u00b7 Read in a few minutes</p>
</article>`;
};

/* ------------------------------------------------------------ the index */

export function guidesIndex() {
  const body = `${pageHead(0, {
    title: 'Advice from the counter',
    lede: 'What we end up explaining in person, written down. Every figure here is one we publish on a product page \u2014 where there is no figure, the guide says so rather than inventing one.',
    image: 'assets/hero-tiller.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Advice' }],
  })}

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">${guides.length} guides</p>
        <h2>Work out what you need before you spend</h2>
      </div>
      <p class="lede">None of this is a sales pitch. Two of these guides will talk you out of a purchase if it is the wrong one.</p>
    </div>
    <div class="guide-grid">${guides.map((g) => card(g, 0)).join('\n')}</div>
  </div>
</section>

<section class="band band-dark">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Still not sure</p>
        <h2>Ask at any of our ${branchCount} branches</h2>
      </div>
      <p class="lede">${esc(business.hours)}</p>
    </div>
    ${enquiryPanel(0, 'Tell us the land and the crop, and we will tell you the machine')}
  </div>
</section>`;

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
    .map((s) => {
      const paras = (s.p || []).map((t) => `<p>${esc(t)}</p>`).join('\n');
      const list = s.list
        ? `<ul class="guide-list">${s.list.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
        : '';
      const table = s.table
        ? `<div class="table-scroll" role="region" aria-label="${esc(s.title ?? 'Table')}, scroll sideways for more" tabindex="0">
    <table>
      <thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${s.table.rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
        .join('\n')}</tbody>
    </table>
  </div>
  ${s.table.note ? `<p class="note">${esc(s.table.note)}</p>` : ''}`
        : '';
      return `<section class="guide-section">
  <h2>${esc(s.h)}</h2>
  ${paras}
  ${list}
  ${table}
</section>`;
    })
    .join('\n');

  // A guide that gives no way to act on it wastes the reader's time, so each
  // one ends at the ranges it was actually about.
  const related = guide.related
    .map((slug) => products.find((p) => p.slug === slug))
    .filter(Boolean)
    .map(
      (p) => `<a class="pill-link" href="../products/${p.slug}.html">${esc(p.name)}</a>`,
    )
    .join('\n');

  const others = guides
    .filter((g) => g.slug !== guide.slug)
    .slice(0, 3)
    .map((g) => card(g, 1))
    .join('\n');

  const body = `${pageHead(1, {
    title: esc(guide.title),
    lede: esc(guide.lede),
    image: 'assets/hero-tiller.webp',
    crumbs: [
      { label: 'Home', href: 'index.html' },
      { label: 'Advice', href: 'guides.html' },
      { label: 'This guide' },
    ],
  })}

<section class="band">
  <div class="wrap wrap-prose">
    ${sections}
    <p class="guide-source">${esc(guide.source)}</p>
    ${related ? `<div class="guide-related">
      <p class="eyebrow">What this guide is about</p>
      <div class="pill-row">${related}</div>
    </div>` : ''}
  </div>
</section>

<section class="band band-dark">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Ask a person</p>
        <h2>We would rather answer it than have you guess</h2>
      </div>
      <p class="lede">${esc(business.hours)}</p>
    </div>
    ${enquiryPanel(1, 'Tell us the land and the crop')}
  </div>
</section>

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">More advice</p>
        <h2>Other things worth knowing first</h2>
      </div>
    </div>
    <div class="guide-grid">${others}</div>
  </div>
</section>`;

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
