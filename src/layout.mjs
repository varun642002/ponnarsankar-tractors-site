import { readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  business, nav, products, branches, branchCount, productOfferings, districts,
  ticker,
} from './data.mjs';
import { icon } from './icons.mjs';

const assetsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const assetFiles = new Set(readdirSync(assetsDir));

/** Intrinsic size of an image, read straight from the file's header.
 *  Written onto every <img> so the browser can reserve the right box before
 *  the bytes arrive, instead of reflowing the page around it as it loads.
 *  WebP, PNG and JPEG all keep their dimensions within the first few hundred
 *  bytes, so this reads the head of the file rather than decoding it. */
const sizeCache = new Map();
function intrinsic(name) {
  if (sizeCache.has(name)) return sizeCache.get(name);
  let out = null;
  try {
    const fd = openSync(join(assetsDir, name), 'r');
    const b = Buffer.alloc(32768);
    const read = readSync(fd, b, 0, b.length, 0);
    closeSync(fd);
    if (b.slice(0, 4).toString('ascii') === 'RIFF' && b.slice(8, 12).toString('ascii') === 'WEBP') {
      const kind = b.slice(12, 16).toString('ascii');
      if (kind === 'VP8X') out = { w: (b.readUIntLE(24, 3) & 0xffffff) + 1, h: (b.readUIntLE(27, 3) & 0xffffff) + 1 };
      else if (kind === 'VP8L') {
        const n = b.readUInt32LE(21);
        out = { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
      } else if (kind === 'VP8 ') out = { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    } else if (b.readUInt32BE(0) === 0x89504e47) {
      out = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    } else if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < read - 9; ) {
        if (b[i] !== 0xff) { i++; continue; }
        const marker = b[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          out = { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
          break;
        }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch {
    out = null;
  }
  sizeCache.set(name, out);
  return out;
}
// 1920 and 2560 exist for the full-bleed hero photographs only; optimize.py
// writes them for nothing else, and the filter below simply finds none.
const VARIANT_WIDTHS = [480, 720, 960, 1440, 1920, 2560];

/**
 * An <img> offering the narrow variants optimize.py wrote, so a phone fetches a
 * 480px file rather than the 4600px source. Falls back to the original for the
 * few images already small enough to have no variants.
 */
/* `defer` writes the picture into data-src / data-srcset instead of src and
   srcset, so the browser does not fetch it and a script decides when it does.
 *
 * loading="lazy" could not do this job. The hero's three slides are stacked in
 * one grid cell at the top of the page and hidden with opacity, so every one
 * of them is inside the viewport as far as the loader is concerned, and all
 * three were downloaded before the first could paint — 198KB of pictures
 * ahead of a picture the visitor was waiting on. On a slow connection that was
 * sixteen seconds to first paint against three on every other page.
 */
export function img(src, { alt = '', cls = '', sizes = '100vw', prefix = '', eager = false, defer = false, style = '' } = {}) {
  const m = /^assets\/(.+)\.(?:webp|jpe?g|png)$/i.exec(src);
  const widths = m ? VARIANT_WIDTHS.filter((w) => assetFiles.has(`${m[1]}-${w}.webp`)) : [];
  const url = (w) => `${prefix}assets/${m[1]}-${w}.webp`;
  const fallback = widths.includes(960) ? url(960) : widths.length ? url(widths[widths.length - 1]) : prefix + src;

  // the file actually served, so the box matches what arrives
  const measured = intrinsic(fallback.replace(/^.*assets\//, '')) ;

  const set = widths.length ? widths.map((w) => `${url(w)} ${w}w`).join(', ') : '';

  return [
    '<img',
    cls ? `class="${cls}"` : '',
    // one picture's own crop, where a stylesheet rule would have to guess
    style ? `style="${style}"` : '',
    defer ? `data-src="${fallback}"` : `src="${fallback}"`,
    // the box is reserved either way, so nothing jumps when the picture lands
    measured ? `width="${measured.w}" height="${measured.h}"` : '',
    set ? `${defer ? 'data-srcset' : 'srcset'}="${set}"` : '',
    widths.length ? `sizes="${sizes}"` : '',
    `alt="${alt}"`,
    eager ? 'fetchpriority="high"' : 'loading="lazy"',
    'decoding="async">',
  ].filter(Boolean).join(' ');
}

/** Reused by the card grid and the product pages. */
export const SIZES = {
  // A full-bleed photograph gets the pixels it is drawn at, and no fewer. A
  // phone used to be told 70vw here, on the grounds that a near-opaque scrim
  // covered the picture anyway and the softness was one nobody could see. That
  // scrim is gone — the hero shows its photograph from the first frame — so
  // the picture is now the thing being looked at and the discount was being
  // taken against a reader who can see it.
  full: '100vw',
  // Measured, and re-measured after the cards became a sideways rail. They are
  // a fixed width now, not a fraction of the viewport: 245px at 320, 300px at
  // its widest, 280px on a desktop. The old viewport formula still described
  // the grid they used to be and claimed 334px on a 390px phone, which at
  // three times density asked for 1002px and so fetched the 1440 file — 43KB
  // for a card drawn at 284. One flat number is both truer and simpler.
  card: '300px',
  // the review videos are portrait phone footage on a sideways rail
  vreview: '232px',
  model: '(min-width:840px) 292px, calc(100vw - 92px)',
  // on a long range a phone draws the part small, beside its name
  part: '(min-width:840px) 292px, (min-width:720px) calc(100vw - 92px), 80px',
  // the job rows draw a small square beside the text, never more than 150px
  // Thumbnails are deliberately under-served: tapping one opens the lightbox,
  // which loads the largest variant, so the grid does not need full density.
  certificate: '(min-width:720px) 46vw, calc(100vw - 76px)',
  quote: '(min-width:900px) 30vw, 60vw',
  // the review picture is the same fixed shape as a card on a desktop and
  // close to full width on a phone, measured at 312px and 300px
  review: '(max-width:760px) calc(100vw - 78px), 300px',
  logo: '230px',
  // the home page's range photographs: two across, then three; on a phone the
  // first two run full width and the rest sit two to a row
  rangeWide: '(min-width:1560px) 684px, (min-width:1300px) calc(50vw - 96px), (min-width:1000px) calc(50vw - 52px), calc(100vw - 36px)',
  range: '(min-width:1560px) 448px, (min-width:1300px) calc(33vw - 72px), (min-width:1000px) calc(33vw - 43px), calc(50vw - 26px)',
  // the same three, but one to a row on a phone and a tablet
  rangeThird: '(min-width:1560px) 448px, (min-width:1300px) calc(33vw - 72px), (min-width:1000px) calc(33vw - 43px), calc(100vw - 36px)',
  half: '(min-width:1000px) 56vw, 100vw',
  // the shop front and the two certificates on the about page
  shop: '(min-width:1560px) 660px, (min-width:1000px) 46vw, calc(100vw - 36px)',
  certHalf: '(min-width:1000px) 26vw, calc(50vw - 26px)',
};

/** Where the built site will be served from. build.mjs imports this so the
    sitemap, the canonical links and the share card URL cannot drift apart. */
export const ORIGIN = (process.env.SITE_ORIGIN
  || 'https://ponnarsankartractors.com').replace(/\/$/, '');

/** One analytics tag, added only when a build asks for it:
 *
 *   SITE_ANALYTICS=https://plausible.io/js/script.js \
 *   SITE_ANALYTICS_ID=ponnarsankartractors.com node build.mjs
 *
 * Nothing is loaded otherwise, so the site stays at zero third-party requests
 * until there is an account to point it at. Both Plausible and GoatCounter
 * take this shape; neither sets a cookie, so no consent banner is needed.
 */
const ANALYTICS = process.env.SITE_ANALYTICS
  ? `<script defer src="${process.env.SITE_ANALYTICS}"${
      process.env.SITE_ANALYTICS_ID ? ` data-domain="${process.env.SITE_ANALYTICS_ID}"` : ''
    }></script>`
  : '';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Pages in products/ sit one level down, so every shared link takes a prefix.
export const up = (depth) => (depth ? '../' : '');

/* A machine's own anchor on its range page. Search deep-links to it, so the
   id has to come from one place: a second spelling of this rule somewhere
   else would send half the results to the top of the page instead. */
export const modelId = (name) =>
  'm-' +
  String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function mark(depth) {
  return `<a class="mark" href="${up(depth)}index.html">
  <img class="mark-logo" src="${up(depth)}assets/logo-on-dark.svg" alt="${esc(business.name)}" width="218" height="56">
  <span class="mark-since">${esc(business.tagline)}</span>
</a>`;
}

export function telRow(phone) {
  return `<div class="tel-row">
  <span class="tel-num">${phone.display}</span>
  <button class="copy" type="button" data-copy="${phone.raw}">Copy</button>
</div>`;
}

function header(depth, current) {
  const p = up(depth);
  const navItems = nav
    .filter((item) => item.topBar !== false)
    .map((item) => {
      const href = item.href.startsWith('http') ? item.href : p + item.href;
      if (item.children) {
        const menu = products
          .map((pr) => `<a href="${p}products/${pr.slug}.html">${esc(pr.name)}</a>`)
          .join('\n');
        const here = current === 'products' ? ' aria-current="page"' : '';
        return `<div class="has-menu">
  <a class="nav-top" href="${p}products.html"${here}>${item.label}</a>
  <div class="nav-menu glass-dark">${menu}</div>
</div>`;
      }
      const aria = current === item.label.toLowerCase() ? ' aria-current="page"' : '';
      return `<a href="${href}"${aria}>${item.label}</a>`;
    })
    .join('\n');

  const drawerItems = nav
    .map((item) => {
      const href = item.href.startsWith('http') ? item.href : p + item.href;
      if (item.children) {
        return (
          `<a href="${p}products.html">Products</a>` +
          products
            .map((pr) => `<a class="sub" href="${p}products/${pr.slug}.html">${esc(pr.name)}</a>`)
            .join('\n')
        );
      }
      return `<a href="${href}">${item.label}</a>`;
    })
    .join('\n');

  return `<header class="site-head">
  <div class="wrap">
    <div class="head-row glass-dark">
      ${mark(depth)}
      <nav class="nav" aria-label="Main">${navItems}</nav>
      <div class="head-tools">
        <button class="chip burger" id="burger" type="button" aria-expanded="false" aria-controls="drawer">Menu</button>
        <!--LANG-->
        <a class="btn btn-amber head-call" href="${p}contact.html">Enquire</a>
      </div>
    </div>
    <nav class="drawer glass-dark" id="drawer" aria-label="Mobile" hidden>
      <button class="drawer-search" type="button" data-search-open
        aria-haspopup="dialog" aria-controls="search-wrap" hidden>Search this site</button>
      ${drawerItems}
      <!--LANG--></nav>
  </div>
</header>`;
}

/* The search panel. It ships hidden on every page, and app.js reveals both it
   and the trigger in the header once it runs — a visitor without JavaScript is
   never shown a box that cannot search. The index itself is a separate file
   fetched the first time the panel opens, so nobody pays for it until they
   use it. */
const searchPanel = `<div class="search-wrap" id="search-wrap" hidden>
  <div class="search-scrim" data-search-close></div>
  <div class="search-panel glass" role="dialog" aria-modal="true" aria-label="Search this site">
    <div class="search-field">
      <input id="search-input" type="search" role="combobox" aria-expanded="false"
        aria-controls="search-results" aria-autocomplete="list" autocomplete="off"
        placeholder="Search machines, guides and branches" aria-label="Search this site">
      <button class="search-close" type="button" data-search-close>Close</button>
    </div>
    <p class="search-hint" id="search-hint">A machine, a size, a town or a question.</p>
    <ul class="search-results" id="search-results" role="listbox" aria-label="Search results"></ul>
  </div>
</div>`;

function socialRail(depth) {
  const p = up(depth);
  // the mark carries the meaning, so each link names itself for a screen reader
  // Each entry carries its name. The rail shows the marks alone until it is
  // hovered or focused, then widens to read like the footer list — so it never
  // sits over the page at rest.
  const entry = (href, name, mark, external) =>
    `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ''} title="${name}">` +
    `${icon(mark)}<span>${name}</span></a>`;

  const links = [
    entry(business.whatsapp, 'WhatsApp', 'whatsapp', true),
    entry(`${p}contact.html`, 'Call us', 'phone', false),
    ...business.social.map((s) => entry(s.href, s.label, s.icon, true)),
    entry(business.maps, 'Find the shop', 'map', true),
  ].join('\n');
  return `<nav class="social-rail" aria-label="Contact shortcuts">${links}</nav>`;
}

// `current` decides whether the keyword blocks appear: they are worth ~6KB of
// markup and only earn it on the home page, not on all thirteen.
function footer(depth, current) {
  const p = up(depth);
  const productLinks = products
    .map((pr) => `<li><a href="${p}products/${pr.slug}.html">${esc(pr.name)}</a></li>`)
    .join('\n');
  const quickLinks = nav
    .filter((i) => !i.children)
    .map((i) => `<li><a href="${i.href.startsWith('http') ? i.href : p + i.href}">${i.label}</a></li>`)
    .join('\n');
  const socialLinks = business.social
    .map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${icon(s.icon)}${s.label}</a></li>`)
    .join('\n');
  const termPills = (list) =>
    list
      .map((t) => `<span>${esc(t.en)}<i>${esc(t.ta)}</i></span>`)
      .join('\n');

  return `<footer class="foot">
  <div class="wrap">
    <div class="foot-panel glass-dark on-dark">
      <div class="foot-grid">
        <div>
          ${mark(depth)}
          <p class="form-note" style="margin-top:16px;max-width:34ch;padding-left:0">Authorised dealer for VST Tillers Tractors and certified partner of Gomadhi Engineering, serving Namakkal, Trichy, Karur and Salem districts.</p>
          <div class="tel" style="margin-top:16px">${business.phones.map(telRow).join('\n')}</div>
        </div>
        <div>
          <h3>Products</h3>
          <ul>${productLinks}</ul>
        </div>
        <div>
          <h3>Quick links</h3>
          <ul>${quickLinks}
            <li><a href="${p}brochure.html">Brochure <span class="pdf-note">4 pages, PDF</span></a></li>
            <li><a href="${p}sitemap.xml">Sitemap</a></li></ul>
        </div>
        <div>
          <h3>Connect with us</h3>
          <ul>${socialLinks}
            <li><a href="${business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a></li>
            <li><a href="${business.maps}" target="_blank" rel="noopener">${icon('map')}Find the shop</a></li>
          </ul>
        </div>
      </div>
      ${current === 'home' ? `<details class="seo-block">
        <summary>Product offerings</summary>
        <div class="terms">${termPills(productOfferings)}</div>
      </details>` : ''}
      <div class="foot-bottom">
        <span>${esc(business.name)} &middot; Established ${business.since}</span>
        <span>Serving ${districts.slice(0, -1).join(', ')} and ${districts[districts.length - 1]}</span>
        <span>${esc(business.hours)}</span>
      </div>
    </div>
  </div>
</footer>`;
}


/** Shared block: every branch as a glass card. */
// Delivery and service reach beyond the towns with a shop in them. The
// districts are counted off the branch list, never typed.
const serviceArea = `<article class="branch area glass">
  <p class="kicker">Delivery &amp; service</p>
  <h3>${districts.slice(0, -1).join(', ')} and ${districts[districts.length - 1]}</h3>
  <p class="tagline">Machines, spares and service go out from whichever branch is nearest to you. Tell us where the land is and we will say which one that is.</p>
  <div class="cta-row">
    <a class="btn btn-amber" href="tel:${business.phones[0].raw}">${esc(business.phones[0].display)}</a>
    <a class="btn btn-glass" href="${business.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
  </div>
</article>`;

export function branchGrid() {
  const cards = branches
    .map(
      (b) => `<article class="branch${b.head ? ' head' : ''} glass">
  <p class="num">${esc(b.kicker)}</p>
  <h3>${esc(b.name)}</h3>
  <address>${b.address.map(esc).join(',<br>')}</address>
  <div class="tel">${b.phones.map(telRow).join('\n')}</div>
  ${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
  ${b.maps ? `<a class="pill-link" href="${b.maps}" target="_blank" rel="noopener">Get directions &rarr;</a>` : ''}
</article>`,
    )
    .join('\n');

  // Delivery and service reach past the towns that have a shop, so the grid
  // ends with the area card rather than leaving the map looking like five dots.
  return `<div class="branch-grid">${cards}\n${serviceArea}</div>
<p class="hours">${esc(business.hours)}</p>`;
}

/** Shared block: the enquiry panel, used on the home and contact pages. */
/* On a phone the panel is the form: the numbers and address beside it are in
   the footer directly below, so only the contact page repeats them there. */
export function enquiryPanel(depth, heading, { details = false } = {}) {
  // Opens on a prompt, not on the first range: an untouched list used to send
  // "Machine: Blades" on behalf of people who had never chosen blades.
  const machineOptions = '<option value="">Select a machine</option>\n' + products
    .map((p) => `<option>${esc(p.name)}</option>`)
    .join('\n') + '\n<option>Spares or service</option>';
  // Each branch carries its own WhatsApp number, so the enquiry opens a chat
  // with the shop the person actually means rather than always the head office.
  const branchOptions = branches
    .map(
      (b) =>
        `<option data-wa="${esc(b.phones[0].raw)}">${esc(b.name)}${b.head ? ' (head office)' : ''}</option>`,
    )
    .join('\n');

  return `<div class="panel-dark glass-dark on-dark${details ? '' : ' panel-brief'}">
  <div class="two-col">
    <div>
      <p class="eyebrow">Enquiries</p>
      <h2>${heading}</h2>
      <p class="lede">Send an enquiry or simply call the head office. We answer in Tamil and English, Monday to Saturday.</p>
      <div class="tel" style="margin-top:26px">${business.phones.map(telRow).join('\n')}</div>
      <p class="form-note panel-address" style="margin-top:18px;padding-left:0">${business.address.lines.join(', ')}</p>
      <div class="cta-row">
        <a class="btn btn-amber" href="${business.whatsapp}" target="_blank" rel="noopener">Message on WhatsApp</a>
        <a class="btn btn-glass panel-map" href="${business.maps}" target="_blank" rel="noopener">Get directions</a>
      </div>
    </div>
    <form class="form" id="enquiry" data-wa="${esc(business.phones[0].raw)}" novalidate>
      <!-- Two reasons people write to a tractor shop, and they are not the
           same conversation. Someone buying wants to talk about acreage and
           crop; someone whose tiller will not start wants to say what it is
           doing and when they can bring it in. One form asked everybody the
           buying questions, so a repair arrived as "Machine: Spares or
           service" with the fault buried in a box labelled "Acreage, crop".
           The switch is a radio group, and which fields show is CSS off
           :checked, so it works before the script has run. -->
      <fieldset class="modes">
        <legend class="sr-only">What are you writing about?</legend>
        <input type="radio" name="mode" id="mode-buy" value="buy" checked>
        <label for="mode-buy">Buying a machine</label>
        <input type="radio" name="mode" id="mode-fix" value="fix">
        <label for="mode-fix">Repair or spares</label>
      </fieldset>
      <div class="field">
        <label for="f-name">Your name <span class="req">(required)</span></label>
        <input id="f-name" name="name" type="text" autocomplete="name" required aria-describedby="form-note">
      </div>
      <div class="field">
        <label for="f-phone">Phone number <span class="req">(required)</span></label>
        <input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="form-note">
      </div>
      <div class="field only-buy">
        <label for="f-machine">Machine you are interested in</label>
        <select id="f-machine" name="machine">${machineOptions}</select>
      </div>
      <!-- Free text, not a list of what we sell: a machine needing repair is
           often one somebody else sold them, and a dropdown that cannot name
           it would turn them away at the first question. -->
      <div class="field only-fix">
        <label for="f-own">Which machine do you have?</label>
        <input id="f-own" name="own" type="text" placeholder="Make and model, or just what it is">
      </div>
      <div class="field only-fix">
        <label for="f-fault">What is it doing?</label>
        <textarea id="f-fault" name="fault" placeholder="When it started, what you hear or see"></textarea>
      </div>
      <!-- Repairs happen at the branch workshop, not in the field. Saying so
           here is kinder than letting someone describe a fault, press send and
           find out afterwards; and the third option is there because a machine
           that cannot be moved is still worth a conversation. -->
      <div class="field only-fix">
        <label for="f-bring">Can you bring it to the branch?</label>
        <select id="f-bring" name="bring">
          <option>Yes, I can bring it in</option>
          <option>Not easily — I need to ask what to do</option>
          <option>I want to ask about parts only</option>
        </select>
        <p class="field-note">Repairs are carried out at the branch workshop. If the machine
        cannot be moved, say so and we will talk it through on the phone.</p>
      </div>
      <div class="field">
        <label for="f-branch">Nearest branch</label>
        <select id="f-branch" name="branch">${branchOptions}</select>
      </div>
      <div class="field only-buy">
        <label for="f-msg">Acreage, crop or anything else</label>
        <textarea id="f-msg" name="message"></textarea>
      </div>
      <button class="btn btn-amber" type="submit">Send on WhatsApp</button>
      <p class="form-note" id="form-note">This opens WhatsApp with your enquiry written out, addressed to the branch you choose. Nothing is sent until you press send there.</p>
    </form>
  </div>
</div>`;
}

/* The running strip of facts, directly under the dark band at the top of
   every page. The list is printed twice into one track and the animation
   moves the track by exactly half its width, so the second copy lands where
   the first was and the loop has no visible seam. The copy is aria-hidden so
   a screen reader does not read every line out twice. */
const tickRun = (hidden) =>
  `<div class="tick-run"${hidden ? ' aria-hidden="true"' : ''}>${ticker
    .map((t) => `<span class="tick">${icon(t.icon)}${esc(t.text)}</span>`)
    .join('')}</div>`;

export const tickerBar = `<div class="ticker on-dark" role="complementary" aria-label="At a glance">
  <div class="tick-track">${tickRun(false)}${tickRun(true)}</div>
</div>`;

/** Shared block: the inner-page header with breadcrumbs. */
export function pageHead(depth, { title, lede, image, crumbs, cls = '' }) {
  const p = up(depth);
  const trail = crumbs
    .map((c, i) =>
      i === crumbs.length - 1
        ? `<span>${esc(c.label)}</span>`
        : `<a href="${p + c.href}">${esc(c.label)}</a>`,
    )
    .join('<span>/</span>');
  return `<section class="page-head on-dark${cls ? ` ${cls}` : ''}">
  ${image ? img(image, { cls: 'page-head-img', prefix: p, sizes: SIZES.full, eager: true }) : ''}
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb">${trail}</nav>
    <h1>${title}</h1>
    ${lede ? `<p class="lede">${lede}</p>` : ''}
  </div>
</section>`;
}

/**
 * Wraps a page body. `mode` is "document" for a deployable file or "fragment"
 * for the Claude artifact, whose host supplies the document skeleton.
 */
export function shell({ depth = 0, current = '', title, description, body, jsonLd, mode = 'document', base }) {
  const p = up(depth);
  // Fonts are served from this site, so there is no third-party stylesheet to
  // fetch before the font files can even be discovered.
  //
  // One face is preloaded, not two. A preload jumps the queue ahead of the
  // stylesheet, which is the only thing holding up first paint, and on a
  // 400kbps connection the body font's 28KB cost about 700ms of it. Measured
  // three ways: preloading both, preloading the display face alone, and
  // preloading neither. Neither was no faster than the display face alone,
  // and left the fonts to be discovered inside the stylesheet, arriving nine
  // seconds in — the page would sit in fallback type and then restyle itself
  // under the reader. The display face is 10KB, sets the headings, and its
  // fallback is a different width, so a late swap there is the one that
  // shows. The body face is larger, is not what the eye lands on first, and
  // its fallback is close enough to live with for a second.
  // Re-measure before changing this; it is a trade, not a rule.
  const head = `<title>${esc(title)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${p}assets/fonts/saira-condensed-800.woff2">
<link rel="stylesheet" href="${p}styles.css">
<link rel="icon" href="${p}assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${p}assets/apple-touch-icon.png">
<meta name="theme-color" content="#024E38">`;

  // The ticker sits above the header, not under it: the header is a sticky
  // floating pill, so the strip simply scrolls away and the pill then sticks
  // to the top on its own. Putting it below meant it only appeared after the
  // hero, which is not where a strip of facts earns its place.
  const page = `${tickerBar}
${header(depth, current)}
<nav class="skip-nav" aria-label="Skip links"><a class="skip" href="#main">Skip to the page</a></nav>
<main id="main" tabindex="-1">
${body}
</main>
${footer(depth, current)}
${socialRail(depth)}
${searchPanel}
<script src="${p}app.js" defer></script>${ANALYTICS}`;

  if (mode === 'fragment') return `${head}\n${page}\n`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${base ? `<base href="${base}">` : ''}
${head}
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(business.name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${ORIGIN}/assets/share-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A Gomadhi round baler in a harvested field, under the Ponnar Sankar Tractor Spares name">
<meta name="twitter:card" content="summary_large_image">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
${(Array.isArray(jsonLd) ? jsonLd : [jsonLd])
  .filter(Boolean)
  .map((d) => `<script type="application/ld+json">${JSON.stringify(d)}</script>`)
  .join('\n')}
</head>
<body data-base="${p}">
${page}
</body>
</html>
`;
}
