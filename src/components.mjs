/** Fragments shared by more than one page. */
import {
  business, support, testimonials, videoReviews, products, branches, branchWord,
  productOfferings, brandGroups, videos, waAbout,
  faqs,
} from './data.mjs';
import { esc, img, SIZES, ORIGIN } from './layout.mjs';
import { icon } from './icons.mjs';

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
  closes: '19:00',
};

/** The dealership and its other shops, so a search engine can place each one.
    Every branch is its own node under the head office, since they are real
    separate addresses with their own phone numbers, not one store. */
export const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'AutoPartsStore',
  '@id': `${ORIGIN}/#business`,
  name: business.name,
  // the web address and older listings use this one, so searches for it still match
  alternateName: 'Ponnar Sankar Tractors',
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
      ...(b.maps ? { hasMap: b.maps } : {}),
      openingHoursSpecification: [HOURS],
    })),
};

/* Two ranges have a better picture than the one in their own entry, whose
   file is under 350px wide and would be soft at the size these pages use. */
const LARGE = { 'power-tiller': 'assets/tiller-95.webp', blades: 'assets/blade-bull-power-hd.png' };
export const rangePhoto = (p) => LARGE[p.slug] ?? p.image;

const modelCount = (n) => `${n} model${n > 1 ? 's' : ''}`;

/* One range on the products page: photograph, the figures a buyer compares
   first, and two ways on. The name is the link and stretches over the whole
   block; the price button sits above that layer, because an anchor inside an
   anchor is invalid. The figures are the first model's, so where there are
   more models it is named above them. `level` is the heading the outline needs at that spot. */
export const rangeBlock = (p, { level = 3, sizes = SIZES.range } = {}) => `<div class="p-range">
  <span class="h-pic">${img(rangePhoto(p), { alt: '', sizes })}</span>
  <div class="p-copy">
    <h${level}><a class="card-open" href="products/${p.slug}.html">${esc(p.name)}</a></h${level}>
    <p class="ta">${p.ta}</p>
    <p>${esc(p.summary)}</p>
    ${p.models.length > 1 ? `<p class="p-model">${esc(p.models[0].name)}</p>` : ''}
    <dl class="p-specs">${(p.models[0].specs ?? [])
      .slice(0, 3)
      .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
      .join('')}</dl>
    <div class="p-foot">
      <a class="btn btn-amber card-price" href="${waAbout(p.name)}" target="_blank" rel="noopener">${icon('whatsapp')}Get quotation</a>
      <span class="p-more">${modelCount(p.models.length)} &rarr;</span>
    </div>
  </div>
</div>`;

// Who built the machine. Four names, and one of them is ours.
export const makerList = ({ links = false } = {}) => `<div class="h-makers">${brandGroups
  .map((b) => `<div class="h-maker">
  <h3>${esc(b.maker)}</h3>
  ${b.standing ? `<span class="seal">${esc(b.standing)}</span>` : ''}
  <p>${esc(b.note)}</p>
  ${links && b.site ? `<a class="h-site" href="${b.site}" target="_blank" rel="noopener">About ${esc(b.maker)} &rarr;</a>` : ''}
</div>`)
  .join('\n')}</div>`;

// Every shop on one line: name, address, number, directions.
export const shopList = `<ul class="h-shops">${branches
  .map((b) => `<li>
  <div><h3>${esc(b.name)}</h3><small>${esc(b.kicker)}</small></div>
  <address>${b.address.map(esc).join(',<br>')}</address>
  <a class="h-tel" href="tel:${esc(b.phones[0].raw)}">${esc(b.phones[0].display)}</a>
  ${b.maps ? `<a class="h-map" href="${b.maps}" target="_blank" rel="noopener">Get directions &rarr;</a>` : ''}
</li>`)
  .join('\n')}</ul>`;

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

/* The customers, on film. Same idea as the channel videos above: the page
   ships a poster and a button, and the player is built on the click — five
   videos is thirty megabytes, and almost nobody presses play. Without
   JavaScript the button is a plain link to the file, which still plays.
   Portrait, because every one was filmed on a phone held upright. */
export const videoReviewBlock = `<div class="vreviews" tabindex="0" role="region" aria-label="Customer films, scroll sideways">${videoReviews
  .map(
    (v, i) => `<figure class="vreview">
  <a class="vreview-play" href="${v.src}" data-video-file="${v.src}"
     aria-label="Play a customer's review, ${Math.round(v.seconds)} seconds long">
    ${img(v.poster, { alt: '', sizes: SIZES.vreview })}
    <span class="video-icon" aria-hidden="true"></span>
    <span class="vreview-len">${Math.round(v.seconds)}s</span>
  </a>
  ${v.name ? `<figcaption>${esc(v.name)}${v.place ? ` &middot; ${esc(v.place)}` : ''}</figcaption>` : ''}
</figure>`,
  )
  .join('\n')}</div>`;

export const supportTiles = `<div class="tiles tiles--support">${support
  .map(
    (s) => `<div class="tile glass">
  <p class="num">${esc(s.kicker)}</p>
  <h3>${esc(s.title)}</h3>
  <p>${esc(s.body)}</p>
</div>`,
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
