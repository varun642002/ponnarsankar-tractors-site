import { business, subsidy, guides } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, img, SIZES } from '../layout.mjs';
import { icon } from '../icons.mjs';
import { localBusiness, breadcrumbSchema } from '../components.mjs';

/* --------------------------------------------------------------- subsidy */

export function subsidyPage() {
  const body = `${pageHead(0, {
    title: esc(subsidy.title),
    lede: esc(subsidy.lede),
    image: 'assets/hero-baler.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Subsidy' }],
    cls: 'a-head',
  })}

<div class="home">
<section class="h-band">
  <div class="wrap s-split">
    <div>
      <h2>Four steps, and the order matters</h2>
      <p class="lede">Most applications that stall do so at the first step, not the last.</p>
    </div>
    <ol class="s-steps">${subsidy.steps
      .map((s) => `<li><span class="s-n" aria-hidden="true">${Number(s.n)}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></div></li>`)
      .join('\n')}</ol>
  </div>
</section>

<section class="h-care s-papers on-dark">
  ${img('assets/tiller-95.webp', { cls: 'h-care-img', alt: '', sizes: SIZES.half })}
  <div class="h-care-copy">
    <h2>What to have ready</h2>
    <p class="lede">Gather these before you go. Keep the originals with you and a photocopy of each to leave behind.</p>
    <ul class="doc-list">${subsidy.documents.map((d) => `<li>${esc(d)}</li>`).join('\n')}</ul>
    <p class="doc-caveat">${esc(subsidy.caveat)}</p>
  </div>
</section>

<section class="h-band">
  <div class="wrap s-split">
    <h2>The department decides, not the dealer</h2>
    <div class="s-where">
      <p class="lede">We can quote the machine and tell you whether it is on the approved list. Everything else goes through the Agriculture Department.</p>
      <p>Register on the government's Uzhavan app, or ask at your Agricultural Engineering or block agriculture office. General scheme details are on the state portal.</p>
      <div class="cta-row">
        <a class="btn btn-amber" href="${business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}Ask us for a quotation</a>
        <a class="s-portal" href="${subsidy.portal.href}" target="_blank" rel="noopener">${esc(subsidy.portal.label)}</a>
      </div>
    </div>
  </div>
</section>

<section class="h-band h-tint" id="advice">
  <div class="wrap">
    <div class="h-head">
      <h2>Work out which machine you are claiming for</h2>
      <p class="lede">A claim names one machine, so the size has to be right before the
      application goes in. These are the questions we answer at the counter, written down.
      Every figure in them is one we publish on a product page.</p>
    </div>
    <ul class="s-guides">${guides
      .map((g) => `<li class="s-guide"><h3><a href="guides/${g.slug}.html">${esc(g.title)}</a></h3><p>${esc(g.lede)}</p></li>`)
      .join('\n')}</ul>
  </div>
</section>

<section class="h-band">
  <div class="wrap">${enquiryPanel(0, 'Tell us the machine and we will write the quotation')}</div>
</section>
</div>`;

  return shell({
    current: 'subsidy',
    title: 'Tamil Nadu Farm Machinery Subsidy 2026 | How to Apply',
    description:
      'What the Tamil Nadu farm machinery subsidy asks for: which documents, where to apply, and the dealer quotation you will need for the claim.',
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Subsidy' }])],
    body,
  });
}
