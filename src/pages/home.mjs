import {
  business, carousel, branchCount, branchWord, products, partners, districts, heroCredentials,
  support, brandGroups, branches,
} from '../data.mjs';
import { esc, shell, img, SIZES } from '../layout.mjs';
import { icon } from '../icons.mjs';
import { localBusiness, quoteBlock, videoReviewBlock, faqSection, faqSchema } from '../components.mjs';

/* The ranges as photographs. Two of them carry a better picture here than on
   their own card, because the card's own file is under 350px wide and would be
   soft at this size. The first two run wide; the rest are three to a row. */
const LARGE = { 'power-tiller': 'assets/tiller-95.webp', blades: 'assets/blade-bull-power-hd.png' };
const ORDER = ['power-tiller', 'round-baler'];
const ranges = [...products].sort((a, b) => {
  const at = (p) => (ORDER.includes(p.slug) ? ORDER.indexOf(p.slug) : p.slug === 'blades' ? 99 : 9);
  return at(a) - at(b);
});
const rangePhotos = `<div class="h-ranges">${ranges
  .map((p, i) => `<a class="h-range${i < 2 ? ' is-wide' : ''}" href="products/${p.slug}.html">
  <span class="h-pic">${img(LARGE[p.slug] ?? p.image, { alt: '', sizes: i < 2 ? SIZES.rangeWide : SIZES.range })}</span>
  <h3>${esc(p.name)}</h3>
  <p>${esc(p.summary)}</p>
</a>`)
  .join('\n')}</div>`;

const makers = `<div class="h-makers">${brandGroups
  .map((b) => `<div class="h-maker">
  <h3>${esc(b.maker)}</h3>
  ${b.standing ? `<span class="seal">${esc(b.standing)}</span>` : ''}
  <p>${esc(b.note)}</p>
</div>`)
  .join('\n')}</div>`;

const shops = `<ul class="h-shops">${branches
  .map((b) => `<li>
  <div><h3>${esc(b.name)}</h3><small>${esc(b.kicker)}</small></div>
  <address>${b.address.map(esc).join(',<br>')}</address>
  <a class="h-tel" href="tel:${esc(b.phones[0].raw)}">${esc(b.phones[0].display)}</a>
  ${b.maps ? `<a class="h-map" href="${b.maps}" target="_blank" rel="noopener">Get directions &rarr;</a>` : ''}
</li>`)
  .join('\n')}</ul>`;

export function home(mode) {
  // The hero carries three things that do not change from slide to slide: who
  // this business is, how to reach it, and what it is authorised to sell. The
  // headline, the body and the picture are the slide's own. Nothing is floated
  // over the picture: the figures are a row under it, where they were, and the
  // slide's own machine is named on the dot that selects it.
  const ticks = heroCredentials.map((t) => `<li>${icon('check')}${esc(t)}</li>`).join('');

  const phone = business.phones[0];
  const actions = `<div class="cta-row">
      <a class="btn btn-amber" href="tel:${esc(phone.raw)}">${icon('phone')}Call now</a>
      <a class="btn btn-glass" href="${esc(business.whatsapp)}" rel="noopener">${icon('whatsapp')}Chat on WhatsApp</a>
    </div>`;

  const slides = carousel
    .map(
      // `inert` as well as aria-hidden: aria-hidden alone hides a slide from a
      // screen reader while leaving its two buttons in the tab order, so a
      // keyboard user tabbed into a slide nobody can see and pressed links
      // they could not read. inert takes them out of the tab order too.
      (s, i) => `<article class="slide${i === 0 ? ' is-active' : ''}" aria-hidden="${i !== 0}"${i ? ' inert' : ''}>
  ${img(s.image, { cls: 'slide-img', sizes: SIZES.full, eager: i === 0, defer: i !== 0, style: `object-position:${s.focus}` })}
  <div class="wrap slide-inner">
    <div class="slide-copy">
      <p class="eyebrow">Since ${business.since} &middot; ${esc(districts[0])}'s farm machinery dealer</p>
      ${i === 0 ? '<h1>' : '<h2>'}${s.title}${i === 0 ? '</h1>' : '</h2>'}
      <p class="lede">${esc(s.body)}</p>
      ${actions}
      <ul class="hero-ticks">${ticks}</ul>
    </div>
  </div>
</article>`,
    )
    .join('\n');

  const dots = carousel
    .map(
      (s, i) =>
        `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-label="Slide ${i + 1}: ${esc(s.eyebrow)}"></button>`,
    )
    .join('\n');

  const body = `<section class="hero on-dark">
  <div class="slides">${slides}
  <!-- Not role="tablist": a tablist may contain only tabs, and this one holds
       a back arrow, a forward arrow and a pause button as well as the dots.
       The dots keep the tab semantics on a wrapper of their own; the three
       buttons are plain buttons with labels, which is what they are. -->
  <div class="slide-nav" aria-label="Featured equipment">
    <button class="arrow" id="slide-prev" type="button" aria-label="Previous slide">&larr;</button>
    <span class="slide-dots" role="tablist" aria-label="Choose a slide">${dots}</span>
    <button class="arrow" id="slide-next" type="button" aria-label="Next slide">&rarr;</button>
    <button class="arrow" id="slide-pause" type="button" aria-label="Pause the slideshow"><svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3.5" height="12" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor"/></svg></button>
  </div>
  </div>
  <p class="sr-only" id="slide-status" role="status" aria-live="polite"></p>
  <div class="wrap plate-wrap">
    <!-- A dt/dd pair only means anything inside a dl. These were in plain
         divs, so four figures and their labels were read out as loose text. -->
    <dl class="plate">
      <div class="glass-dark"><dt>${business.yearsTrading} years</dt><dd>In business</dd></div>
      <div class="glass-dark"><dt>${branchCount} branches</dt><dd>Across Tamil Nadu</dd></div>
      <div class="glass-dark"><dt>${products.length} ranges</dt><dd>Of farm machinery</dd></div>
      <div class="glass-dark"><dt>${partners.length} dealerships</dt><dd>${partners.map((x) => x.name.split(' ')[0]).join(' and ')}</dd></div>
    </dl>
  </div>
</section>


<div class="home">
<section class="h-band" id="equipment">
  <div class="wrap">
    <div class="h-head">
      <h2>Find your machine</h2>
      <p class="lede">Every range is demonstrated on your own land before you buy, with spares held at every branch.</p>
    </div>
    ${rangePhotos}
  </div>
</section>

<section class="h-care on-dark" id="support">
  ${img('assets/tiller-130.webp', { cls: 'h-care-img', alt: 'VST Shakti 130 DI power tiller', sizes: SIZES.half })}
  <div class="h-care-copy">
    <h2>We look after it once you own it</h2>
    <ul>${support.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('\n')}</ul>
  </div>
</section>

<section class="h-band" id="brands">
  <div class="wrap">
    <div class="h-head">
      <h2>Who builds the machines we sell</h2>
      <p class="lede">Who built a machine tells you where its spares come from and who stands behind the warranty.</p>
    </div>
    ${makers}
  </div>
</section>

<section class="h-band h-tint" id="customer-films">
  <div class="wrap">
    <div class="h-head">
      <h2>Customers who bought here, <em>in their own words</em></h2>
      <p class="lede">Filmed at the branches. Nothing is scripted and nothing is cut. None of them downloads until you press play.</p>
    </div>
    <div class="h-say">${quoteBlock}${videoReviewBlock}</div>
  </div>
</section>

<section class="h-band" id="branches">
  <div class="wrap">
    <div class="h-head">
      <h2>${branchWord[0].toUpperCase() + branchWord.slice(1)} branches, one phone call away</h2>
      <p class="lede">Sales, spares and service at every location. Call ahead and we will keep the machine you want ready to look at.</p>
    </div>
    ${shops}
    <p class="hours">${esc(business.hours)}</p>
  </div>
</section>

${faqSection(0)}

<section class="h-end on-dark" id="contact">
  ${img('assets/hero-cultivator.webp', { cls: 'h-end-img', sizes: SIZES.full })}
  <div class="wrap">
    <h2>Tell us what you farm, we will tell you what fits</h2>
    <p class="lede">Send an enquiry or simply call the head office. We answer in Tamil and English, Monday to Saturday.</p>
    <div class="cta-row">
      <a class="btn btn-amber" href="tel:${esc(phone.raw)}">${icon('phone')}${esc(phone.display)}</a>
      <a class="btn btn-glass" href="contact.html">Write an enquiry</a>
    </div>
  </div>
</section>
</div>`;

  return shell({
    mode,
    current: 'home',
    title: 'Power Tillers & Tractor Implements in Namakkal | Ponnar Sankar',
    description:
      `Authorised VST Shakti and Gomadhi dealer in Namakkal. Power tillers, rotavators, balers, tippers and tanker spares from ${branchWord} branches since 1988.`,
    jsonLd: [localBusiness, faqSchema],
    body,
  });
}
