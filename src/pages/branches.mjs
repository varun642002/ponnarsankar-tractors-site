import { business, branches, branchWord, branchCount } from '../data.mjs';
import { esc, branchGrid, enquiryPanel, pageHead, shell } from '../layout.mjs';
import { localBusiness, breadcrumbSchema } from '../components.mjs';

/* -------------------------------------------------------------- branches */

export function branchesPage() {
  const body = `${pageHead(0, {
    title: 'Our branches',
    lede: 'Visit us at any of our locations across Namakkal, Trichy and Karur districts.',
    image: 'assets/hero-cultivator.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Branches' }],
  })}

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">${branchCount} shops</p>
        <!-- The cards below are h3. Without an h2 here they followed the
             page's h1 directly, which leaves a hole in the heading outline
             a screen reader reads out. -->
        <h2>Every branch, with its address and its phone number</h2>
      </div>
      <p class="lede">${esc(business.hours)}</p>
    </div>
    ${branchGrid()}
  </div>
</section>

<section class="band">
  <div class="wrap">${enquiryPanel(0, 'Call ahead and we will have the machine ready')}</div>
</section>`;

  return shell({
    current: 'branches',
    title: 'Our Branches in Namakkal, Trichy & Karur | Ponnar Sankar',
    description:
      `${branchWord[0].toUpperCase() + branchWord.slice(1)} Ponnar Sankar Tractor Spares branches across Tamil Nadu: Paramathi Velur head office, ${branches.slice(1).map((b) => b.name).join(', ')}.`,
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Branches' }])],
    body,
  });
}
/* --------------------------------------------------------------- contact */

export function contact() {
  const body = `${pageHead(0, {
    title: 'Contact us',
    lede: 'Call, message on WhatsApp, or send an enquiry and we will come back to you.',
    image: 'assets/hero-tiller.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Contact' }],
  })}

<section class="band">
  <div class="wrap">${enquiryPanel(0, 'Tell us what you farm, we will tell you what fits', { details: true })}</div>
</section>

<section class="band">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <p class="eyebrow">Head office</p>
        <h2>Where to find us</h2>
      </div>
      <p class="lede">${esc(business.hours)}</p>
    </div>
    ${branchGrid()}
  </div>
</section>`;

  return shell({
    current: 'contact',
    title: 'Contact Us | Tractor Implement Dealer in Namakkal & Trichy',
    description:
      'Call +91 90423 50451 or +91 94434 24552, or visit the Ponnar Sankar Tractor Spares head office on Bypass Road, Padamudipaalayam, Paramathi Velur, Namakkal.',
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Contact' }])],
    body,
  });
}
