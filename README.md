# Ponnar Sankar Tractor Spares

A redesign of [ponnarsankartractors.com](https://ponnarsankartractors.com/) — the site of a
VST Tillers and Gomadhi Engineering dealership in Paramathi Velur, Namakkal, Tamil Nadu,
trading since 1988.

Live at **https://varun642002.github.io/ponnarsankar-tractors-site/**

No framework and no build dependencies. Pages are generated from the content and templates
in `src/` into a `dist/` folder of plain HTML you can host anywhere.

## Deploying

`.github/workflows/deploy.yml` runs `node build.mjs` and publishes `dist/` to GitHub Pages on
every push to `main`, so the generated HTML never enters the repository. Push, and the live
site follows.

To serve from the real domain instead, set the origin so `sitemap.xml`, `robots.txt` and the
404 page's `<base>` point at the right host:

```bash
SITE_ORIGIN=https://ponnarsankartractors.com node build.mjs
```

## Call and WhatsApp counts

Taps on Call, WhatsApp and the enquiry form are counted by `functions/` (Cloudflare Pages
Functions) into a D1 database, and read at `/clicks`. Only daily totals are kept: no cookies,
no addresses, nothing a visitor typed. GitHub Pages cannot run functions, so nothing is
counted there.

The Pages project's production settings hold the two things it needs: the D1 binding `CLICKS`
(database `ponnarsankar-clicks`) and the secret `STATS_KEY`, which opens `/clicks`. To change
the key, change the secret and publish again. `functions/schema.sql` creates the table.

Publish from the repository root, so wrangler finds `functions/`.

## Build and preview

```bash
node build.mjs     # writes dist/
node serve.mjs     # serves dist/ on http://localhost:4321
```

`build.mjs` needs nothing beyond Node 18 or newer — no install step, no bundler. The
`package.json` exists only for the browser tests; the build never reads it.

## Checks

```bash
node check.mjs    # after a build: links, images, fonts, sitemap, page structure
npm ci && npx playwright install chromium && npm test   # phone-sized browser tests
```

`check.mjs` has no dependencies and verifies the built output — every link, image and font
file resolves, no template rendered `undefined`, each page has one `<h1>` and a description,
the stylesheet's comments and braces balance, the sitemap matches the pages exactly, the 404
has its `<base>`, no full-size source image slipped past `optimize.py`, and every character
on the site is covered by the font subsets.

The Playwright suite runs at two phone sizes and covers the things only a real browser
shows: horizontal overflow, 44px tap targets, the menu overlay, the carousel, the enquiry
form, the lightbox, the Tamil toggle, and that phones get resized images. Both run in CI and
the deploy waits on them.

One caveat when previewing locally: `404.html` carries a `<base>` pointing at the deploy
path, so a default build serves it unstyled from `localhost`. Build with the local origin to
check that page:

```bash
SITE_ORIGIN=http://localhost:4321 SITE_DIST=.test-dist node build.mjs
SITE_DIST=.test-dist node serve.mjs
```

Keep `SITE_DIST` in that command. A build with a local origin writes that address into every
canonical link, the sitemap and the share image, and one left in `dist/` was once uploaded to
the live site. `check.mjs` now fails on it. To publish by hand, always build and check first:

```bash
npm run check && npx wrangler pages deploy dist --project-name=ponnarsankar-tractors --branch=main
```

## Regenerating images and fonts

Two maintenance scripts need Python; nothing else does, and the build never runs them. Their
output is committed, so a normal build and deploy needs neither.

```bash
python optimize.py                                   # after adding or replacing an image
node build.mjs && python fonts.py && node build.mjs  # after changing copy or a font weight
```

`optimize.py` writes 480/720/960/1440px WebP variants beside each source; `build.mjs` finds
them by reading the directory and offers them through `srcset`.

`fonts.py` downloads the fonts from Google, subsets them to the characters the built pages
actually use, and writes `src/fonts.css` plus a coverage manifest. One file per family where
the family is variable, one per weight where it is not — Saira Condensed and IBM Plex Mono
are static, so each weight is its own file. If you add copy using a character the subsets do
not cover, `check.mjs` fails and names it; re-run `fonts.py`.

## What gets built

Twelve pages, plus `sitemap.xml` and `robots.txt`:

| Page | Source |
| --- | --- |
| Home, with the hero carousel | `src/pages/home.mjs` |
| Products index and the seven detail pages | `src/pages/products.mjs` |
| About, with the certificates and photo gallery | `src/pages/about.mjs` |
| Branches and contact | `src/pages/branches.mjs` |
| 404 | `src/pages/not-found.mjs` |

Fragments used by more than one page — the badge strip, product cards, support
tiles, partner cards, the quote and the LocalBusiness data — live in
`src/components.mjs`.

`dist/index.artifact.html` is the home page without the surrounding `<html>` document, for
hosts that supply their own. Ignore it if you are deploying the folder as a normal site.

## Layout

```
assets/        product photographs, certificates, gallery images
src/data.mjs       all content: products, specifications, branches, keyword lists
src/layout.mjs     the page shell, header, footer, <img> helper, shared blocks
src/components.mjs fragments used by more than one page
src/pages/         one module per page
src/fonts.css      written by fonts.py; prepended to the stylesheet at build
src/styles.css     the whole stylesheet
src/app.js         carousel, language toggle, gallery lightbox, enquiry form
build.mjs      renders src/ into dist/
serve.mjs      a static server for local preview only
```

To change a specification, a branch address or a phone number, edit `src/data.mjs` and
rebuild. Nothing is hard-coded into the markup.

## Content

Product specifications, branch addresses and the bilingual keyword lists were taken from the
existing site. Models the dealership publishes no figures for are shown as "specifications on
request" rather than filled in with guesses.

Two gaps worth knowing about:

- The Rasipuram branch has no street address or map pin of its own on the current site. Its
  card uses a Google Maps search link and notes that calls reach the head office.
- The product photographs are the low-resolution ones from the existing site.

## Notes

- The enquiry form has no server behind it. Submitting assembles the enquiry as text to copy
  into WhatsApp or read out on a call.
- Phone numbers are shown as selectable text with a copy button, because `tel:` links are
  unreliable in embedded contexts.
- Light theme only. The green panels are brand colour, not a dark mode.
- Tamil and English throughout, with the choice remembered between pages.
