import { carousel, branchCount, branchWord, products, partners } from '../data.mjs';
import { esc, branchGrid, enquiryPanel, shell, img, SIZES, tickerBar } from '../layout.mjs';
import {
  localBusiness, badgeStrip, productCards, supportTiles, partnerCards, quoteBlock,
  useCaseCards, brandBlocks, videoBlock, distributorList, brandStrip,
} from '../components.mjs';

export function home(mode) {
  const slides = carousel
    .map(
      (s, i) => `<article class="slide${i === 0 ? ' is-active' : ''}" aria-hidden="${i !== 0}">
  ${img(s.image, { cls: 'slide-img', sizes: SIZES.full, eager: i === 0 })}
  <div class="wrap slide-inner">
    <p class="eyebrow">${esc(s.eyebrow)}</p>
    ${i === 0 ? '<h1>' : '<h2>'}${s.title}${i === 0 ? '</h1>' : '</h2>'}
    <p class="lede">${esc(s.body)}</p>
    <div class="cta-row">
      <a class="btn btn-amber" href="${s.cta.href}">${esc(s.cta.label)}</a>
      <a class="btn btn-glass" href="branches.html">Find your branch</a>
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
  <div class="slide-nav" role="tablist" aria-label="Featured equipment">
    <button class="arrow" id="slide-prev" type="button" aria-label="Previous slide">&larr;</button>
    ${dots}
    <button class="arrow" id="slide-next" type="button" aria-label="Next slide">&rarr;</button>
    <button class="arrow" id="slide-pause" type="button" aria-label="Pause the slideshow"><svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3.5" height="12" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor"/></svg></button>
  </div>
  </div>
  <p class="sr-only" id="slide-status" role="status" aria-live="polite"></p>
  <div class="wrap plate-wrap">
    <div class="plate">
      <div class="glass-dark"><dt>1988</dt><dd>Serving farmers since</dd></div>
      <div class="glass-dark"><dt>${branchCount} branches</dt><dd>Across Tamil Nadu</dd></div>
      <div class="glass-dark"><dt>${products.length} ranges</dt><dd>Of farm machinery</dd></div>
      <div class="glass-dark"><dt>${partners.length} dealerships</dt><dd>${partners.map((x) => x.name.split(' ')[0]).join(' and ')}</dd></div>
    </div>
  </div>
</section>

${tickerBar}

<section class="band-tight"><div class="wrap">${brandStrip}</div></section>

<section class="band-tight"><div class="wrap">${badgeStrip}</div></section>

<section class="band" id="jobs">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">By the job</p>
        <h2 class="ta-swap" data-ta="என்ன வேலைக்கு இயந்திரம் வேண்டும்?">What job do you need a machine for?</h2>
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
        <h2 class="ta-swap" data-ta="விவசாய உபகரணங்கள்">Everything from first tillage to the last bale</h2>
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
        <h2 class="ta-swap" data-ta="விற்பனைக்குப் பின் சேவை">A machine is only as good as the service behind it</h2>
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
        <h2 class="ta-swap" data-ta="அங்கீகரிக்கப்பட்ட பங்காளிகள்">Certificates on the wall, not just claims on a page</h2>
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
        <h2 class="ta-swap" data-ta="பிராண்டுகள்">Two makers we are appointed by, and one workshop that is ours</h2>
      </div>
      <p class="lede">Who built a machine tells you where its spares come from and who stands behind the warranty.</p>
    </div>
    ${distributorList}
    ${brandBlocks()}
  </div>
</section>

<section class="band band-dark" id="watch">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">See it working</p>
        <h2 class="ta-swap" data-ta="வயலில் பார்க்க">The machines in the field, not on a brochure</h2>
      </div>
      <p class="lede">From our own channel. Nothing loads until you press play.</p>
    </div>
    ${videoBlock}
  </div>
</section>

<section class="band"><div class="wrap">${quoteBlock}</div></section>

<section class="band" id="branches">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Branch network</p>
        <h2 class="ta-swap" data-ta="எங்கள் கிளைகள்">${branchWord[0].toUpperCase() + branchWord.slice(1)} branches, one phone call away</h2>
      </div>
      <p class="lede">Sales, spares and service at every location. Call ahead and we will keep the machine you want ready to look at.</p>
    </div>
    ${branchGrid()}
  </div>
</section>

<section class="band" id="contact">
  <div class="wrap">${enquiryPanel(0, 'Tell us what you farm, we will tell you what fits')}</div>
</section>`;

  return shell({
    mode,
    current: 'home',
    title: 'Ponnar Sankar Tractors',
    description:
      `Authorised VST Tillers and Gomadhi Engineering dealer in Paramathi Velur, Namakkal. Power tillers, round balers, rotavators, cultivators, tippers, water tankers and mulchers, with spares and service from ${branchWord} branches across Tamil Nadu since 1988.`,
    jsonLd: localBusiness,
    body,
  });
}
