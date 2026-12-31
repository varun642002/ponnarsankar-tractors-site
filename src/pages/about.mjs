import { business, stats, whyUs, partners, branchWord } from '../data.mjs';
import { esc, pageHead, shell, img, SIZES } from '../layout.mjs';
import { icon } from '../icons.mjs';
import { localBusiness, breadcrumbSchema, videoReviewBlock, videoBlock } from '../components.mjs';

export function about() {
  const phone = business.phones[0];
  const body = `${pageHead(0, {
    title: 'Empowering farmers <em>since 1988</em>',
    lede: 'A trusted name in agricultural machinery across Tamil Nadu, and authorised dealers for VST Tillers Tractors and Gomadhi Engineering.',
    image: 'assets/hero-tiller.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'About' }],
    cls: 'a-head',
  })}

<div class="home">
<section class="a-facts on-dark">
  <div class="wrap">${stats
      // the finished figure is in the markup, so the page reads correctly with
      // no script; app.js counts up to it when it first comes into view
      .map((s) => {
        const [, digits, suffix] = /^(\d+)(.*)$/.exec(s.value) || [, '', s.value];
        const count = digits ? ` data-count="${digits}" data-suffix="${esc(suffix)}"` : '';
        return `<div class="a-fact"><b${count}>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`;
      })
      .join('\n')}</div>
</section>

<section class="h-band">
  <div class="wrap a-story">
    ${img('assets/about-hero.png', { cls: 'a-shop', alt: 'The shop at Paramathi Velur, with machines standing outside', sizes: SIZES.shop })}
    <div>
      <h2>${business.yearsTrading} years of the same advice: buy what suits your land</h2>
      <p class="lede">Since 1988 we have sold premium power tillers, rotary tillers, round balers and a complete range of farm implements. With ${branchWord} branches we serve farmers of every scale — and our commitment runs past the sale, into spares, servicing and technical help that keeps the machine working.</p>
    </div>
  </div>
</section>

<section class="h-end a-vow on-dark">
  ${img('assets/hero-baler.webp', { cls: 'h-end-img', sizes: SIZES.full })}
  <div class="wrap">
    <blockquote>Every farmer deserves machinery they can rely on, and service that does not disappear after the sale.</blockquote>
    <footer><b>${esc(business.name)}</b>Paramathi Velur, Namakkal</footer>
  </div>
</section>

<section class="h-band">
  <div class="wrap a-why">
    <h2>Six reasons farmers keep coming back</h2>
    <ul>${whyUs.map((w) => `<li><h3>${esc(w.title)}</h3><p>${esc(w.body)}</p></li>`).join('\n')}</ul>
  </div>
</section>

<section class="h-band h-tint" id="certificates">
  <div class="wrap a-certs">
    <div>
      <h2>The dealership certificates in full</h2>
      <p class="lede">Official certificates from both manufacturers, held at the head office and reproduced here.</p>
      ${partners.map((p) => `<h3>${esc(p.name)}</h3>\n<p>${esc(p.body)}</p>`).join('\n')}
    </div>
    ${partners
      .map(
        (p) => `<a class="a-cert" href="${p.certificate.replace('.png', '-960.webp')}" target="_blank" rel="noopener">
  ${img(p.certificate, { alt: `${esc(p.name)} dealership certificate`, sizes: SIZES.certHalf })}
  <span>Open full size</span>
</a>`,
      )
      .join('\n')}
  </div>
</section>

<section class="h-band" id="films">
  <div class="wrap">
    <div class="h-head">
      <h2>Farmers who bought here, in their own words</h2>
      <p class="lede">Filmed at the branches, by us. Nothing is scripted and nothing is cut. Press one to play it; none of them downloads until you do.</p>
    </div>
    ${videoReviewBlock}
  </div>
</section>

<section class="h-band a-watch" id="watch">
  <div class="wrap">
    <div class="h-head">
      <h2>The machines in the field, not on a brochure</h2>
      <p class="lede">From our own channel. Nothing loads until you press play.</p>
    </div>
    ${videoBlock}
  </div>
</section>

<section class="h-end on-dark">
  ${img('assets/hero-cultivator.webp', { cls: 'h-end-img', sizes: SIZES.full })}
  <div class="wrap">
    <h2>Tell us what you farm, we will tell you what fits</h2>
    <div class="cta-row">
      <a class="btn btn-amber" href="tel:${esc(phone.raw)}">${icon('phone')}${esc(phone.display)}</a>
      <a class="btn btn-glass" href="index.html#equipment">Explore our products</a>
    </div>
  </div>
</section>
</div>
`;

  return shell({
    current: 'about',
    title: 'About Us | VST & Gomadhi Dealer in Namakkal Since 1988',
    description:
      `Serving farmers in Namakkal, Trichy and Karur since 1988. Authorised VST Shakti and Gomadhi dealer with ${branchWord} branches, spares and service.`,
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'About' }])],
    body,
  });
}
