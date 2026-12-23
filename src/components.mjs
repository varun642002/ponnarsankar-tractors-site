/** Fragments shared by more than one page. */
import {
  business, badges, support, partners, testimonials, products, branches, branchWord,
  productOfferings, useCases, useCaseCount, brandGroups, videos, waAbout,
  tradeBrands, faqs,
} from './data.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, img, SIZES, ORIGIN } from './layout.mjs';
import { icon } from './icons.mjs';

/* A logo given as SVG is drawn by a plain <img>, not by img(), which exists to
   emit a srcset of raster variants. The width and height attributes still have
   to be right: a wrong pair reserves the wrong box and the strip jumps as each
   mark loads. Rather than type a guess per logo, read the file's own viewBox
   at build time and scale it to a common height. Vector art has no "natural"
   pixel size, so the pair is only a ratio; 48 is the tallest any of these are
   drawn, which keeps the numbers readable in the markup. */
const svgBox = (file, h = 48) => {
  const src = readFileSync(join('assets', file.replace(/^assets\//, '')), 'utf8');
  const m = /viewBox="([\d.\s-]+)"/.exec(src);
  if (!m) throw new Error(`${file}: no viewBox, so its shape cannot be reserved`);
  const [, , w, vh] = m[1].trim().split(/\s+/).map(Number);
  if (!w || !vh) throw new Error(`${file}: viewBox has no size`);
  return { w: Math.round((w / vh) * h), h };
};

const svgLogo = (file, alt, h, onDark = false) => {
  const { w, h: hh } = svgBox(file, h);
  const cls = onDark ? ' class="mark-chip"' : '';
  return `<img src="${file}"${cls} alt="${alt}" width="${w}" height="${hh}" loading="lazy" decoding="async">`;
};

// A branch's address is written as two lines for the page; schema.org wants
// the street on its own and the town and postcode apart from it. Each branch
// line reads "<street>" then "<locality> — <postcode>", so the second line is
// split on the dash where there is one.
const postal = (lines) => {
  // A branch may be given as one line, with no street. An empty streetAddress
  // or locality is worse than none at all, so a one-line address becomes the
  // locality and no street is claimed.
  const [first, tail = ''] = lines;
  const m = /^(.*?)\s*[—-]\s*([\d\s]+)$/.exec(tail);
  const locality = (m ? m[1] : tail).trim().replace(/,\s*Tamil Nadu$/i, '');
  return {
    '@type': 'PostalAddress',
    ...(tail ? { streetAddress: first } : {}),
    addressLocality: locality || first.replace(/,\s*Tamil Nadu$/i, '').trim(),
    ...(m ? { postalCode: m[2].replace(/\s+/g, '') } : {}),
    addressRegion: 'Tamil Nadu',
    addressCountry: 'IN',
  };
};

const HOURS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens: '09:00',
  closes: '18:00',
};

/** The dealership and its other shops, so a search engine can place each one.
    Every branch is its own node under the head office, since they are real
    separate addresses with their own phone numbers, not one store. */
export const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'AutoPartsStore',
  '@id': `${ORIGIN}/#business`,
  name: business.name,
  url: `${ORIGIN}/`,
  image: `${ORIGIN}/assets/share-card.jpg`,
  logo: `${ORIGIN}/assets/apple-touch-icon.png`,
  description:
    `Authorised VST Tillers Tractors and Gomadhi Engineering dealer in Namakkal, selling power tillers, round balers, rotavators, cultivators and farm implements with spares and service from ${branchWord} branches across Tamil Nadu.`,
  foundingDate: String(business.since),
  telephone: business.phones.map((p) => p.raw),
  priceRange: '$$',
  currenciesAccepted: 'INR',
  address: postal(business.address.lines),
  hasMap: business.maps,
  openingHoursSpecification: [HOURS],
  areaServed: ['Namakkal', 'Tiruchirapalli', 'Karur', 'Salem', 'Erode'].map((n) => ({
    '@type': 'AdministrativeArea',
    name: n,
  })),
  // each offering is { en, ta }; schema takes one name
  makesOffer: productOfferings.map((o) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Product', name: o.en },
  })),
  sameAs: business.social.map((s) => s.href),
  // The single testimonial the dealership gave us, marked up as what it is.
  // No aggregateRating until there are real ratings to aggregate — a made-up
  // star count is exactly what gets structured data distrusted.
  review: testimonials.map((t) => ({
    '@type': 'Review',
    reviewBody: t.quote,
    author: { '@type': 'Person', name: t.name },
  })),
  subOrganization: branches
    .filter((b) => !b.head)
    .map((b) => ({
      '@type': 'AutoPartsStore',
      name: `${business.name} — ${b.name}`,
      parentOrganization: { '@id': `${ORIGIN}/#business` },
      telephone: b.phones.map((x) => x.raw),
      address: postal(b.address),
      hasMap: b.maps,
      openingHoursSpecification: [HOURS],
    })),
};

export const badgeStrip = `<div class="badges">${badges
  .map(
    (b, i) => `<div class="badge glass">
  <i>${String(i + 1).padStart(2, '0')}</i>
  <span><b>${esc(b.title)}</b><span>${esc(b.note)}</span></span>
</div>`,
  )
  .join('\n')}</div>`;

// The three figures a buyer compares first — engine, width, tractor size —
// taken from the model's own spec list. Printed on the card so two machines
// can be weighed against each other without opening both pages.
export const specChips = (model, limit = 3) =>
  model.specs && model.specs.length
    ? `<ul class="chips">${model.specs
        .slice(0, limit)
        .map(([k, v]) => `<li><span>${esc(k)}</span>${esc(v)}</li>`)
        .join('')}</ul>`
    : '';

// A card is a link, so the enquiry button cannot sit inside it: a button
// within an anchor is invalid and a tap would open whichever the browser
// guessed. Card and button are siblings in a wrapper instead.
export const productCards = (depth = 0) =>
  `<div class="grid" role="region" aria-label="Our ranges, scroll sideways for more" tabindex="0">${products
    .map(
      // The card is a div, not a link. Both the details link and the price
      // button live inside it, and an anchor inside an anchor is invalid, so
      // "View details" stretches a transparent layer over the whole card to
      // keep it clickable end to end; the price button sits above that layer.
      (p) => `<div class="card glass">
  <span class="card-media">${img(p.image, { cls: 'card-img', alt: esc(p.name), sizes: SIZES.card })}</span>
  <div class="card-body">
    <h3><a class="card-open" href="products/${p.slug}.html">${esc(p.name)}</a><span class="ta">${p.ta}</span></h3>
    <p class="tagline">${esc(p.summary)}</p>
    ${specChips(p.models[0], 2)}
    <ul class="tags">${p.models
      .slice(0, 2)
      .map((m) => `<li>${esc(m.name.replace(/^(VST Shakti |Gomadhi |Tractor )/, ''))}</li>`)
      .join('\n')}</ul>
    <div class="card-foot">
      <a class="btn btn-amber card-price" href="${waAbout(p.name)}" target="_blank" rel="noopener">${icon('whatsapp')}Get quotation</a>
    </div>
  </div>
</div>`,
    )
    .join('\n')}</div>`;

// What job do you need a machine for? The counts come from the ranges each
// card lists, so they cannot go stale.
export const useCaseCards = (depth = 0) =>
  `<div class="jobs">${useCases
    .map(
      (u) => `<a class="job glass" href="${depth ? '../' : ''}products.html#${u.slug}">
  <span class="job-count">${useCaseCount(u)} models</span>
  <h3>${esc(u.title)}<span class="ta">${u.ta}</span></h3>
  <p>${esc(u.body)}</p>
  <ul class="tags">${u.ranges
    .map((slug) => `<li>${esc(products.find((p) => p.slug === slug).name)}</li>`)
    .join('')}</ul>
  <span class="pill-link">See the machines &rarr;</span>
</a>`,
    )
    .join('\n')}</div>`;

// Grouped by who built the machine. Three names, and one of them is ours.
export const brandBlocks = (depth = 0) =>
  `<div class="brands" role="region" aria-label="The makers we deal with, scroll sideways for more" tabindex="0">${brandGroups
    .map(
      (b) => `<article class="brand glass">
  <div class="brand-head">
    <h3>${esc(b.maker)}</h3>
    ${b.standing ? `<span class="seal">${esc(b.standing)}</span>` : ''}
  </div>
  ${b.note ? `<p class="tagline">${esc(b.note)}</p>` : ''}
  <ul class="brand-ranges">${b.ranges
    .map(
      (p) => `<li><a href="${depth ? '' : ''}products/${p.slug}.html">${esc(p.name)}<span>${
        p.models.length
      } model${p.models.length > 1 ? 's' : ''}</span></a></li>`,
    )
    .join('')}</ul>
  ${b.site ? `<a class="pill-link" href="${b.site}" target="_blank" rel="noopener">About ${esc(b.maker)} &rarr;</a>` : ''}
</article>`,
    )
    .join('\n')}</div>`;

// The player is not loaded until it is wanted. A YouTube iframe costs about
// half a megabyte and sets cookies; almost nobody presses play, so the page
// ships a thumbnail and a button and builds the iframe on the click.
export const videoBlock = videos
  .map(
    (v) => `<div class="video glass" data-video="${v.id}" data-title="${esc(v.title)}">
  <button type="button" class="video-play" aria-label="Play: ${esc(v.title)} (${v.length})">
    ${img(v.poster, { alt: '', sizes: SIZES.card })}
    <span class="video-icon" aria-hidden="true"></span>
  </button>
  <div class="video-info">
    <p class="eyebrow">From our channel</p>
    <h3>${esc(v.title)}</h3>
    <p>${esc(v.note)}</p>
    <p class="note">${v.length} on our channel</p>
    <a class="pill-link video-link" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Watch on YouTube &rarr;</a>
  </div>
</div>`,
  )
  .join('\n');

export const supportTiles = `<div class="tiles">${support
  .map(
    (s) => `<div class="tile glass">
  <p class="num">${esc(s.kicker)}</p>
  <h3>${esc(s.title)}</h3>
  <p>${esc(s.body)}</p>
</div>`,
  )
  .join('\n')}</div>`;

export const partnerCards = `<div class="partners">${partners
  .map(
    (p) => `<article class="partner glass">
  <div class="partner-top">
    <h3>${esc(p.name)}</h3>
    ${p.logo ? img(p.logo, { cls: 'partner-logo', alt: esc(p.name), sizes: SIZES.logo }) : ''}
  </div>
  <span class="seal">${esc(p.seal)}</span>
  <p class="tagline">${esc(p.body)}</p>
  <ul class="checks">${p.points.map((t) => `<li>${esc(t)}</li>`).join('\n')}</ul>
  <a class="pill-link" href="${p.site}" target="_blank" rel="noopener">Visit website &rarr;</a>
</article>`,
  )
  .join('\n')}</div>`;

/* Customers, one at a time. The left of the old panel was empty, so each
   review now shows the machine it is about — the picture comes from that
   range's own entry, so it cannot show a baler beside a word about a tiller.
 *
 * With one review it renders as a plain panel: no arrows, no dots, no timer.
 * A carousel of one is a control that does nothing, and announcing "1 of 1"
 * to a screen reader is noise. The controls appear from the second review.
 */
const voiceCard = (t, i) => {
  const range = products.find((p) => p.slug === t.machine);
  // A div, not an li: role="group" on a list item replaces its listitem role,
  // so the list stopped being a list and the item stopped being in one. These
  // are slides of a carousel, which is what role="group" says; nothing about
  // them is a list.
  return `<div class="voice" id="voice-${i}" role="group" aria-roledescription="review"
  aria-label="Review ${i + 1} of ${testimonials.length}"${i ? ' hidden' : ''}>
  ${
    range
      ? `<div class="voice-pic">${img(range.image, {
          alt: `${range.name} — the range this review is about`,
          sizes: SIZES.review,
        })}<span class="voice-tag">${esc(range.name)}</span></div>`
      : ''
  }
  <div class="voice-text">
    <blockquote>&ldquo;${esc(t.quote)}&rdquo;</blockquote>
    <footer><b>${esc(t.name)}</b>${esc(t.role)}</footer>
  </div>
</div>`;
};

const many = testimonials.length > 1;

export const quoteBlock = `<div class="voices glass${many ? ' voices-many' : ''}" id="voices">
  <div class="voices-head">
    <p class="eyebrow">${many ? `What ${testimonials.length} customers told us` : 'From a customer'}</p>
    ${
      many
        ? `<div class="voices-nav">
      <button class="round" id="voice-prev" type="button" aria-label="Previous review">&larr;</button>
      <button class="round" id="voice-pause" type="button" aria-pressed="false" aria-label="Pause the reviews">&#10073;&#10073;</button>
      <button class="round" id="voice-next" type="button" aria-label="Next review">&rarr;</button>
    </div>`
        : ''
    }
  </div>
  <div class="voice-list">${testimonials.map(voiceCard).join('\n')}</div>
  ${
    many
      ? `<div class="voice-dots" id="voice-dots" role="tablist" aria-label="Choose a review">${testimonials
          .map(
            (t, i) =>
              `<button class="voice-dot" type="button" role="tab" data-go="${i}"
        aria-selected="${i === 0}" aria-controls="voice-${i}" aria-label="Review ${i + 1}: ${esc(
          t.name,
        )}"></button>`,
          )
          .join('')}</div>
  <p class="sr-only" id="voice-status" role="status" aria-live="polite"></p>`
      : ''
  }
</div>`;

// "Brands we deal in": the same three as a quiet strip. A maker with no logo
// file is set in our own display face rather than given a picture of someone
// else's mark taken off the web.
export const brandStrip = `<div class="strip">
  <!-- role="region" on the <ul> itself replaced its list role, so the marks
       inside stopped being list items as far as a screen reader was
       concerned. The region goes on a wrapper; the list stays a list. -->
  <div class="strip-scroll" role="region" aria-label="Brands we deal in, scroll sideways for more" tabindex="0">
  <ul class="strip-items">${[
    ...brandGroups.map((b) => ({ name: b.maker, logo: b.logo, logoOnDark: b.logoOnDark })),
    ...tradeBrands,
  ]
    .map(
      (b) => `<li>${
        b.logo
          ? b.logo.endsWith('.svg')
            ? svgLogo(b.logo, esc(b.name), 48, b.logoOnDark)
            : img(b.logo, { alt: esc(b.name), sizes: SIZES.logo })
          : `<span class="strip-type">${esc(b.name)}</span>`
      }</li>`,
    )
    .join('')}</ul>
  </div>
</div>`;

/* The questions people actually ask, laid out so both a reader and an answer
   engine can take the whole answer. They are <details> so the section is a
   short list the eye can scan, and open by default would be a wall of text —
   but the text is in the markup either way, which is what a crawler reads. */
export function faqSection(depth = 0) {
  return `<section class="band" id="faq">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Common questions</p>
        <h2>What farmers ask us before they buy</h2>
      </div>
      <p class="lede">Call any branch if yours is not here — we would rather answer it than have you guess.</p>
    </div>
    <div class="faq">${faqs
      .map(
        (f) => `<details class="faq-item glass">
  <summary><h3>${esc(f.q)}</h3></summary>
  <p>${esc(f.a)}</p>
</details>`,
      )
      .join('\n')}</div>
  </div>
</section>`;
}

/* The FAQ in the form Google and the answer engines read it. */
export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

/* The crumb trail in the form a result page prints it: Google draws the path
   under the title instead of a bare URL, and an answer engine gets told where
   the page sits. Built from the same crumbs the page already shows, so the two
   cannot drift. */
export function breadcrumbSchema(crumbs, depth = 0) {
  const p = depth ? '../'.repeat(depth) : '';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${ORIGIN}/${(p + c.href).replace(/^(\.\.\/)+/, '').replace(/^index\.html$/, '')}` } : {}),
    })),
  };
}
