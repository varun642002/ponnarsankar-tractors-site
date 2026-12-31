import { business, branches, branchWord, districts } from '../data.mjs';
import { esc, enquiryPanel, pageHead, shell, img, SIZES } from '../layout.mjs';
import { icon } from '../icons.mjs';
import { localBusiness, breadcrumbSchema, shopList } from '../components.mjs';

/* -------------------------------------------------------------- branches */

export function branchesPage() {
  const [head, ...rest] = branches;
  const phones = (b) => b.phones
    .map((p) => `<a class="h-tel" href="tel:${esc(p.raw)}">${esc(p.display)}</a>`)
    .join('\n');
  // the shop's own number, the same one the enquiry form writes to
  const chat = (b, cls) =>
    `<a class="btn ${cls}" href="https://wa.me/${b.phones[0].raw.replace(/\D/g, '')}?${business.whatsapp.split('?')[1]}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>`;
  const body = `${pageHead(0, {
    title: 'Our branches',
    lede: 'Visit us at any of our locations across Namakkal, Trichy and Karur districts.',
    image: 'assets/hero-cultivator.webp',
    crumbs: [{ label: 'Home', href: 'index.html' }, { label: 'Branches' }],
    cls: 'a-head',
  })}

<div class="home">
<section class="h-band">
  <div class="wrap">
    <div class="h-head">
      <!-- The shops below are h3, so the page needs an h2 above them. -->
      <h2>Every branch, with its address and its phone number</h2>
      <p class="lede">${esc(business.hours)}</p>
    </div>
    <article class="b-shop b-main on-dark">
      <div><h3>${esc(head.name)}</h3><p class="b-kind">${esc(head.kicker)}</p>
      <address>${head.address.map(esc).join(',<br>')}</address></div>
      <div>${phones(head)}</div>
      <div class="b-go">${chat(head, 'btn-amber')}
      <a class="btn btn-glass" href="${head.maps}" target="_blank" rel="noopener">${icon('map')}Get directions</a></div>
    </article>
    <div class="b-shops">${rest
      .map((b) => `<article class="b-shop">
      <h3>${esc(b.name)}</h3><p class="b-kind">${esc(b.kicker)}</p>
      <address>${b.address.map(esc).join(',<br>')}</address>
      ${phones(b)}
      <div class="b-go">${chat(b, 'btn-amber')}
      ${b.maps ? `<a class="h-map" href="${b.maps}" target="_blank" rel="noopener">Get directions &rarr;</a>` : ''}</div>
    </article>`)
      .join('\n')}</div>
  </div>
</section>

<!-- Delivery and service reach beyond the towns with a shop in them. The
     districts are counted off the branch list, never typed. -->
<section class="h-end b-area on-dark">
  ${img('assets/hero-baler.webp', { cls: 'h-end-img', sizes: SIZES.full })}
  <div class="wrap">
    <p class="b-kind">Delivery &amp; service</p>
    <h2>${districts.slice(0, -1).join(', ')} and ${districts[districts.length - 1]}</h2>
    <p class="lede">Machines, spares and service go out from whichever branch is nearest to you. Tell us where the land is and we will say which one that is.</p>
    <div class="cta-row">
      <a class="btn btn-amber" href="tel:${business.phones[0].raw}">${icon('phone')}${esc(business.phones[0].display)}</a>
      <a class="btn btn-glass" href="${business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
    </div>
  </div>
</section>

<section class="h-band">
  <div class="wrap">${enquiryPanel(0, 'Call ahead and we will have the machine ready', { contacts: false })}</div>
</section>
</div>`;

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
    cls: 'a-head',
  })}

<div class="home">
<section class="c-direct on-dark">
  <div class="wrap">
    ${business.phones.map((p) => `<a class="c-big" href="tel:${esc(p.raw)}">${icon('phone')}${esc(p.display)}</a>`).join('\n')}
    <a class="c-big" href="${business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
    <p>${esc(business.hours)}</p>
  </div>
</section>

<section class="h-band">
  <div class="wrap">${enquiryPanel(0, 'Tell us what you farm, we will tell you what fits', { contacts: false })}</div>
</section>

<section class="h-band h-tint">
  <div class="wrap">
    <h2 class="c-where">Where to find us</h2>
    ${shopList}
  </div>
</section>
</div>`;

  return shell({
    current: 'contact',
    title: 'Contact Us | Tractor Implement Dealer in Namakkal & Trichy',
    description:
      'Call +91 90423 50451 or +91 94434 24552, or visit the Ponnar Sankar Tractor Spares head office on Bypass Road, Padamudipaalayam, Paramathi Velur, Namakkal.',
    jsonLd: [localBusiness, breadcrumbSchema([{ label: 'Home', href: 'index.html' }, { label: 'Contact' }])],
    body,
  });
}
