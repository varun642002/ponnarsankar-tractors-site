/** Fragments shared by more than one page. */
import { business, badges, support, partners, testimonials, products, branches, branchWord, productOfferings } from './data.mjs';
import { esc, img, SIZES, ORIGIN } from './layout.mjs';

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

export const productCards = (depth = 0) =>
  `<div class="grid">${products
    .map(
      (p) => `<a class="card glass" href="${depth ? '' : ''}products/${p.slug}.html">
  <span class="card-media">${img(p.image, { cls: 'card-img', alt: esc(p.name), sizes: SIZES.card })}</span>
  <div class="card-body">
    <h3>${esc(p.name)}<span class="ta">${p.ta}</span></h3>
    <p class="tagline">${esc(p.summary)}</p>
    <ul class="tags">${p.models
      .slice(0, 4)
      .map((m) => `<li>${esc(m.name.replace(/^(VST Shakti |Gomadhi |Tractor )/, ''))}</li>`)
      .join('\n')}</ul>
    <div class="card-foot"><span class="pill-link">View details &rarr;</span></div>
  </div>
</a>`,
    )
    .join('\n')}</div>`;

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

export const quoteBlock = `<div class="quote-panel glass">
  <p class="eyebrow">From a customer</p>
  ${testimonials
    .map(
      (t) => `<blockquote>&ldquo;${esc(t.quote)}&rdquo;</blockquote>
  <footer><b>${esc(t.name)}</b>${esc(t.role)}</footer>`,
    )
    .join('\n')}
</div>`;
