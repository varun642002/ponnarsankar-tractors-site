import { business, subsidy, products } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell } from '../layout.mjs';
import { localBusiness } from '../components.mjs';

/* --------------------------------------------------------------- subsidy */

export function subsidyPage() {
  const steps = subsidy.steps
    .map(
      (s) => `<div class="tile glass">
  <p class="num">${s.n}</p>
  <h3>${esc(s.title)}</h3>
  <p>${esc(s.body)}</p>
</div>`,
    )
    .join('\n');

  const docs = subsidy.documents.map((d) => `<li>${esc(d)}</li>`).join('\n');

  const body = `${pageHead(0, {
    title: esc(subsidy.title),
    lede: esc(subsidy.lede),
    image: 'assets/hero-tiller.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Subsidy' }],
  })}

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">How it goes</p>
        <h2 class="ta-swap" data-ta="எப்படி விண்ணப்பிப்பது">Four steps, and the order matters</h2>
      </div>
      <p class="lede">Most applications that stall do so at the first step, not the last.</p>
    </div>
    <div class="tiles">${steps}</div>
  </div>
</section>

<section class="band band-dark">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Papers</p>
        <h2 class="ta-swap" data-ta="தேவையான ஆவணங்கள்">What to have ready</h2>
      </div>
      <p class="lede">Gather these before you go. Keep the originals with you and a photocopy of each to leave behind.</p>
    </div>
    <ul class="doc-list">${docs}</ul>
    <p class="note doc-caveat">${esc(subsidy.caveat)}</p>
  </div>
</section>

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Where to apply</p>
        <h2>The department decides, not the dealer</h2>
      </div>
      <p class="lede">We can quote the machine and tell you whether it is on the approved list. Everything else goes through the Agriculture Department.</p>
    </div>
    <div class="quote-panel glass">
      <p>Applications are made to the Assistant Agricultural Officer at your block office, or through the state portal.</p>
      <div class="cta-row">
        <a class="btn btn-amber" href="${subsidy.portal.href}" target="_blank" rel="noopener">${esc(subsidy.portal.label)}</a>
        <a class="btn btn-glass" href="${business.whatsapp}" target="_blank" rel="noopener">Ask us for a quotation</a>
      </div>
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap">${enquiryPanel(0, 'Tell us the machine and we will write the quotation')}</div>
</section>`;

  return shell({
    current: 'subsidy',
    title: 'Farm machinery subsidy — Ponnar Sankar Tractors',
    description:
      `What the Tamil Nadu farm machinery subsidy asks for: the documents, where to apply, and the dealer quotation. ${products.length} ranges quoted the same day at Ponnar Sankar Tractors.`,
    jsonLd: localBusiness,
    body,
  });
}
