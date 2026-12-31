import {
  badges,
  business,
  branches,
  products,
  partners,
  subsidy,
  support,
  stats,
  districts,
  branchCount,
  branchWord,
} from '../data.mjs';
import { esc, ORIGIN } from '../layout.mjs';

/* "A, B and C" — a printed sheet is read aloud at a counter, so the makers
   and the districts are joined the way someone would say them. */
const andList = (items) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
import { readdirSync } from 'node:fs';

/* ------------------------------------------------------------- brochure */

/* The shop's own brochure: four A4 pages a visitor can print, and the source
   the PDF at /ponnar-sankar-brochure.pdf is rendered from.
 *
 * It does NOT use shell(). A brochure has no header, no menu, no search and
 * no footer, and it has to survive being printed in black and white on a
 * counter printer. Sharing the site's stylesheet would mean carrying every
 * screen rule into a print layout and then undoing most of them, so this page
 * carries its own — about 200 lines against the site's 1400.
 *
 * Every figure in it comes from data.mjs, which is the same source the pages
 * and the search index are built from. Nothing here is typed in twice, so the
 * printed sheet cannot name a machine or a branch the site no longer does.
 */

const A4 = { w: 210, h: 297 };

/* A range picture is drawn 34mm wide. At the 300dpi a counter printer works
   at that is about 400 pixels, so the 480 variant is both the lightest file
   that prints cleanly and far smaller than the original. Pick the smallest
   variant at or above 480, rather than shipping a 3000px photograph into a
   thumbnail — which is what check.mjs was objecting to. */
const assetNames = new Set(readdirSync('assets'));
const printable = (src) => {
  const stem = src.replace(/^assets\//, '').replace(/\.[a-z]+$/i, '');
  for (const w of [480, 720, 960, 1440]) {
    if (assetNames.has(`${stem}-${w}.webp`)) return `assets/${stem}-${w}.webp`;
  }
  return src;
};

/* A millimetre page that a browser prints one-to-one. The screen view shows
   the same boxes with a shadow and a gap, so what you see is the sheet. */
const page = (n, inner) =>
  `<section class="sheet" aria-label="Page ${n} of 4">${inner}
  <p class="foot"><span>${esc(business.name)} · ${esc(business.tagline)}</span><span>${esc(
    ORIGIN.replace(/^https?:\/\//, ''),
  )}</span><span>Page ${n} of 4</span></p>
</section>`;

const phoneList = (phones) => phones.map((p) => esc(p.display)).join(' · ');

/* ---------------------------------------------------------------- page 1 */

function cover() {
  const towns = branches.map((b) => esc(b.name.split(',')[0])).join(' · ');
  // the year, not the count: a printed sheet is still in a drawer next year
  const figures = [{ value: String(business.since), label: 'In business since' }, ...stats.slice(1)]
    .map((s) => `<li><b>${esc(s.value)}</b><span>${esc(s.label)}</span></li>`)
    .join('');

  return page(
    1,
    `<div class="cover">
    <img class="crest" src="assets/logo.svg" alt="" width="300" height="96">
    <h1>${esc(business.name)}</h1>
    <p class="sub">Tractor spares, power tillers and farm implements<br>${esc(business.tagline)}</p>

    <ul class="figures">${figures}</ul>
    <ul class="stands">${badges
      .map((b) => `<li><b>${esc(b.title)}</b><span>${esc(b.note)}</span></li>`)
      .join('')}</ul>

    <div class="cover-foot">
      <p class="towns">${towns}</p>
      <p class="call">${phoneList(business.phones)}</p>
      <p class="url">${esc(ORIGIN.replace(/^https?:\/\//, ''))}</p>
    </div>
  </div>`,
  );
}

/* ---------------------------------------------------------------- page 2 */

/* The line under a range is the first specification its first machine lists,
   which is the figure a buyer sizes a machine by — engine horsepower on a
   tiller, tractor horsepower on a rotavator, capacity on a tanker. */
const headlineSpec = (p) => {
  const spec = p.models[0]?.specs?.[0];
  return spec ? `${spec[0]} ${spec[1]}` : '';
};

function whatWeSell() {
  const rows = products
    .map((p) => {
      const spec = headlineSpec(p);
      const count = p.models.length;
      return `<li class="range">
    <img src="${esc(printable(p.image))}" alt="" width="150" height="110">
    <div>
      <h3>${esc(p.name)}</h3>
      <p class="maker">${esc(p.maker)}${spec ? ` · ${esc(spec)}` : ''}</p>
      <p>${esc(p.summary)}</p>
      <p class="count">${count} ${count === 1 ? 'model' : 'models'} listed</p>
    </div>
  </li>`;
    })
    .join('\n');

  const makers = andList(partners.map((p) => esc(p.name)));

  return page(
    2,
    `<h2>What we sell</h2>
  <p class="lede">We are an authorised dealer for ${makers}, and we stock implements and
  wearing parts from the other makers our customers run. Every machine below is held or
  ordered through ${esc(branchCount === 1 ? 'our branch' : `our ${branchWord} branches`)}
  across ${andList(districts.map(esc))}.</p>
  <ul class="ranges">${rows}</ul>`,
  );
}

/* ---------------------------------------------------------------- page 3 */

/* Blades are the page a farmer actually comes in with a question about, and
   the one thing the site publishes that the makers' own sites do not lay out
   plainly: which size bolts onto which machine. It gets a page to itself. */
function bladeChart() {
  const blades = products.find((p) => p.slug === 'blades');
  const rows = blades.models
    .flatMap((m) =>
      (m.variants ?? []).map(
        (v) => `<tr>
      <td>${esc(m.name)}</td>
      <td>${esc(v.name ?? '—')}</td>
      <td>${esc(v.type ?? '—')}</td>
      <td>${esc(v.thickness ?? '—')}</td>
      <td>${esc(v.hole ?? '—')}</td>
      <td>${esc(v.centre ?? '—')}</td>
      <td>${esc(v.weight ?? '—')}</td>
    </tr>`,
      ),
    )
    .join('\n');

  return page(
    3,
    `<h2>Blade sizes we hold</h2>
  <p class="lede">The hole size and the centre distance decide whether a blade bolts onto
  your machine. Bring the old blade, or tell us the machine and the working width, and we
  will match the pattern, the pitch and the bolt holes.</p>
  <table class="chart">
    <thead><tr>
      <th>Blade</th><th>Size</th><th>Type</th><th>Thick.</th><th>Hole</th><th>Centre</th><th>Weight</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="note">Figures as published by the makers. Bring the part you are replacing and
  we will check it against the chart at the counter.</p>`,
  );
}

/* ---------------------------------------------------------------- page 4 */

function serviceAndBranches() {
  const help = support
    .map((s) => `<li><b>${esc(s.title)}</b><span>${esc(s.body)}</span></li>`)
    .join('');

  const list = branches
    .map(
      (b) => `<li${b.head ? ' class="head"' : ''}>
    <b>${esc(b.name)}</b>${b.kicker ? ` <i>${esc(b.kicker)}</i>` : ''}
    <span>${b.address.map(esc).join('<br>')}</span>
    <span class="call">${phoneList(b.phones)}</span>
  </li>`,
    )
    .join('\n');

  // The subsidy note is the one part of the brochure that sends a reader
  // somewhere other than us, so it says plainly which step is ours.
  const quotationStep = subsidy.steps.find((s) => /quotation/i.test(s.title));

  return page(
    4,
    `<h2>Service, subsidy and where to find us</h2>

  <div class="two">
    <div>
      <h3>What we do after the sale</h3>
      <ul class="help">${help}</ul>
    </div>
    <div>
      <h3>${esc(subsidy.title)}</h3>
      <p>${esc(subsidy.lede)}</p>
      ${quotationStep ? `<p class="ours"><b>${esc(quotationStep.title)}.</b> ${esc(quotationStep.body)}</p>` : ''}
      <p class="note">${esc(subsidy.caveat ?? '')}</p>
    </div>
  </div>

  <h3>Our ${esc(branchWord)} branches</h3>
  <ul class="branches">${list}</ul>

  <p class="hours">${esc(business.hours)}</p>
  <p class="call big">${phoneList(business.phones)} · ${esc(
    ORIGIN.replace(/^https?:\/\//, ''),
  )}</p>`,
  );
}

/* ----------------------------------------------------------------- style */

const style = `
:root{--ink:#0B1F17;--soft:#4A5F55;--green:#0B5C3E;--gold:#E8B10A;--line:#D8DED9;--paper:#fff}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#E9EDEA;color:var(--ink);
  font:400 10.5pt/1.45 "IBM Plex Sans",system-ui,-apple-system,Segoe UI,sans-serif}
h1,h2,h3{font-family:"Saira Condensed","Arial Narrow",Helvetica,sans-serif;font-weight:600;margin:0}
.sheet{position:relative;width:${A4.w}mm;min-height:${A4.h}mm;padding:16mm 15mm 14mm;
  margin:8mm auto;background:var(--paper);box-shadow:0 2mm 6mm rgba(0,0,0,.18)}
.foot{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;
  margin:0;padding-top:2mm;border-top:.4mm solid var(--line);
  font-size:7.5pt;color:var(--soft)}
h2{font-size:21pt;line-height:1.1;color:var(--green);margin-bottom:2mm}
h3{font-size:12pt;margin:4mm 0 2mm}
.lede{color:var(--soft);margin:0 0 5mm;max-width:150mm}
.note{font-size:8.5pt;color:var(--soft)}

/* ---- cover */
/* The cover's contact block is pushed down by margin-top:auto, so the cover's
   own height is what keeps it clear of the sheet footer. At 297-30mm it came
   to within 3px of the footer rule — printed, that reads as a mistake. */
.cover{display:flex;flex-direction:column;align-items:center;text-align:center;
  min-height:${A4.h - 42}mm;padding-top:12mm}
.crest{width:78mm;height:auto}
.cover h1{font-size:34pt;line-height:1.05;margin:8mm 0 0;color:var(--green);letter-spacing:-.3pt}
.cover .sub{margin:4mm 0 0;font-size:12pt;color:var(--soft)}
.figures{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;width:100%;
  list-style:none;margin:16mm 0 0;padding:0}
.stands{display:grid;grid-template-columns:1fr 1fr;gap:7mm 8mm;width:100%;
  list-style:none;margin:16mm 0 0;padding:0;text-align:left}
.stands li{border-left:.8mm solid var(--gold);padding-left:3mm}
.stands b{display:block;font-family:"Saira Condensed","Arial Narrow",Helvetica,sans-serif;
  font-size:12.5pt}
.stands span{display:block;font-size:9.5pt;color:var(--soft);margin-top:.8mm}
.figures li{border:.4mm solid var(--line);border-radius:3mm;padding:4mm 2mm;text-align:center}
.figures b{display:block;font-family:"Saira Condensed","Arial Narrow",Helvetica,sans-serif;font-size:19pt;color:var(--green)}
.figures span{display:block;font-size:8pt;color:var(--soft);margin-top:1mm}
.cover-foot{margin-top:auto;width:100%;border-top:.6mm solid var(--gold);padding-top:5mm}
.towns{margin:0;font-size:10pt;color:var(--soft)}
.call{margin:2mm 0 0;font-size:13pt;font-weight:600}
.url{margin:1mm 0 0;font-size:10pt;color:var(--green)}

/* ---- ranges */
.ranges{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;
  gap:7mm 8mm}
.range{display:grid;grid-template-columns:32mm 1fr;gap:4mm;align-items:start}
.range img{width:32mm;height:24mm;object-fit:cover;border-radius:2mm;background:#F2F5F3}
.range h3{margin:0;font-size:13pt;line-height:1.15}
.range p{margin:1.2mm 0 0;font-size:9.5pt;line-height:1.4}
.range .maker{color:var(--green);font-weight:600;font-size:9pt}
.range .count{color:var(--soft);font-size:8.5pt}

/* ---- blade chart */
.chart{width:100%;border-collapse:collapse;font-size:8pt}
.chart th{background:var(--green);color:#fff;text-align:left;padding:1.8mm 1.5mm;
  font-family:"Saira Condensed","Arial Narrow",Helvetica,sans-serif;font-weight:500;font-size:8pt}
.chart td{padding:1.5mm;border-bottom:.25mm solid var(--line)}
.chart tbody tr:nth-child(even){background:#F4F7F5}

/* ---- service and branches */
.two{display:grid;grid-template-columns:1fr 1fr;gap:8mm}
.two p{margin:0 0 2mm;font-size:9.5pt}
.ours{border-left:.8mm solid var(--gold);padding-left:3mm}
.help{list-style:none;margin:0;padding:0;display:grid;gap:3mm}
.help b{display:block;font-size:10pt}
.help span{display:block;font-size:9pt;color:var(--soft)}
.branches{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.branches li{border:.3mm solid var(--line);border-radius:2mm;padding:3mm}
.branches .head{border-color:var(--green);border-width:.6mm}
.branches b{font-size:10pt}
/* --gold on white is 1.9:1. It reads as decoration on screen and prints as
   nothing at all in grey, so the kicker takes the body green instead and the
   gold stays where it is a rule, not a word. */
.branches i{font-style:normal;font-size:8pt;color:var(--green);font-weight:600}
.branches span{display:block;font-size:9pt;color:var(--soft);margin-top:1mm}
.branches .call{font-size:9.5pt;color:var(--ink);font-weight:600}
.hours{margin:5mm 0 0;font-size:9.5pt;color:var(--soft)}
.call.big{font-size:12pt;margin-top:1mm}

/* ---- the screen-only bar; it is not part of the sheet */
.bar{position:sticky;top:0;z-index:2;display:flex;gap:4mm;align-items:center;justify-content:center;
  padding:3mm;background:var(--green);color:#fff;font-size:10pt}
.bar a,.bar button{font:inherit;font-weight:600;color:var(--ink);background:var(--gold);
  border:0;border-radius:40mm;padding:2mm 6mm;cursor:pointer;text-decoration:none}
.bar a.plain{background:none;color:#fff;text-decoration:underline}

@page{size:A4;margin:0}
@media print{
  body{background:#fff}
  .bar{display:none}
  .sheet{margin:0;box-shadow:none;page-break-after:always;break-after:page}
  .sheet:last-of-type{page-break-after:auto;break-after:auto}
}`;

/* ------------------------------------------------------------------ page */

export function brochure() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Brochure — ${esc(business.name)}</title>
<meta name="description" content="A four-page printable brochure for ${esc(
    business.name,
  )}: the machines we sell, the blade sizes we hold, and all ${esc(branchWord)} branches.">
<link rel="canonical" href="${ORIGIN}/brochure.html">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="fonts.css">
<style>${style}</style>
</head>
<body>
<nav class="bar" aria-label="Brochure actions">
  <span>Four pages, A4 — print it or save it as a PDF.</span>
  <button type="button" onclick="window.print()">Print this</button>
  <a href="assets/ponnar-sankar-brochure.pdf" download>Download the PDF</a>
  <a class="plain" href="index.html">Back to the site</a>
</nav>
<main>
${cover()}
${whatWeSell()}
${bladeChart()}
${serviceAndBranches()}
</main>
</body>
</html>`;
}
