import {
  business, carousel, branchCount, branchWord, products, partners, districts, heroCredentials,
} from '../data.mjs';
import { esc, branchGrid, enquiryPanel, shell, img, SIZES } from '../layout.mjs';
import { icon } from '../icons.mjs';
import {
  localBusiness, badgeStrip, productCards, supportTiles, partnerCards, quoteBlock,
  useCaseCards, brandBlocks, videoBlock, videoReviewBlock, faqSection, faqSchema,
} from '../components.mjs';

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


<section class="band-tight"><div class="wrap">${badgeStrip}</div></section>

<section class="band" id="jobs">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">By the job</p>
        <h2>What job do you need a machine for?</h2>
      </div>
      <p class="lede">Tell us the work and we will take you to the machines that do it. If you already know the range you want, the full list is below.</p>
    </div>
    ${useCaseCards()}
  </div>
</section>

<section class="band" id="equipment">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Equipment range</p>
        <h2>Everything from first tillage to the last bale</h2>
      </div>
      <p class="lede">Each range is stocked with genuine VST and Gomadhi models, demonstrated on your own land before you buy, and backed by spares held at every branch.</p>
    </div>
    ${productCards()}
  </div>
</section>

<section class="band band-dark" id="support">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">After-sales support</p>
        <h2>A machine is only as good as the service behind it</h2>
      </div>
      <p class="lede">Downtime in the middle of a season costs more than the repair. Every branch keeps trained mechanics and the parts they need on the shelf.</p>
    </div>
    ${supportTiles}
  </div>
</section>

<section class="band" id="partners">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Authorised dealerships</p>
        <h2>Certificates on the wall, not just claims on a page</h2>
      </div>
      <p class="lede">Both dealership certificates are held at the head office and shown in full on the about page.</p>
    </div>
    ${partnerCards}
  </div>
</section>

<section class="band" id="brands">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Who builds them</p>
        <h2>Who builds the machines we sell</h2>
      </div>
      <p class="lede">Who built a machine tells you where its spares come from and who stands behind the warranty.</p>
    </div>
    ${brandBlocks()}
  </div>
</section>

<section class="band band-dark" id="watch">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">See it working</p>
        <h2>The machines in the field, not on a brochure</h2>
      </div>
      <p class="lede">From our own channel. Nothing loads until you press play.</p>
    </div>
    ${videoBlock}
  </div>
</section>

<section class="band"><div class="wrap">${quoteBlock}</div></section>

<section class="band band-dark" id="customer-films">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">On film</p>
        <h2>Customers who bought here, <em>in their own words</em></h2>
      </div>
      <p class="lede">Filmed at the branches. Nothing is scripted and nothing is cut. None of them downloads until you press play.</p>
    </div>
    ${videoReviewBlock}
  </div>
</section>

<section class="band" id="branches">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Branch network</p>
        <h2>${branchWord[0].toUpperCase() + branchWord.slice(1)} branches, one phone call away</h2>
      </div>
      <p class="lede">Sales, spares and service at every location. Call ahead and we will keep the machine you want ready to look at.</p>
    </div>
    ${branchGrid()}
  </div>
</section>

${faqSection(0)}

<section class="band" id="contact">
  <div class="wrap">${enquiryPanel(0, 'Tell us what you farm, we will tell you what fits')}</div>
</section>`;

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
