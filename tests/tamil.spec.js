import { test, expect } from '@playwright/test';

/**
 * The Tamil tree.
 *
 * Every page of the site has a twin under /ta/, built by translating the
 * rendered English HTML rather than by a second set of templates. That buys a
 * guarantee — the two trees cannot drift in structure — and introduces two
 * failure modes these tests exist for:
 *
 *   1. a translation unit that falls through the dictionary and leaves English
 *      prose sitting inside a Tamil page, and
 *   2. a relative URL that was not climbed, so an asset or a link that worked
 *      in the English tree 404s one directory deeper.
 *
 * Both are invisible to the build, which happily writes a page with either
 * fault in it. The build's own miss report catches the first for text; what it
 * cannot see is text that arrived through an attribute, or a page that is
 * structurally Tamil and visually broken.
 */

/* One page from each shape the site has: the home page, a product page one
   directory down, a long prose page, and the print sheet. */
const PAGES = ['index.html', 'products/rotavator.html', 'about.html', 'guides/pto-540-or-1000.html'];

test('every Tamil page declares itself Tamil and names its English twin', async ({ page }) => {
  for (const path of PAGES) {
    const res = await page.goto(`/ta/${path}`);
    expect(res.status(), `/ta/${path} should be served`).toBe(200);

    expect(await page.locator('html').getAttribute('lang')).toBe('ta');

    /* The pair of alternates, in both directions. A Tamil page that does not
       point back at its English twin is a duplicate as far as a crawler is
       concerned. */
    const alts = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((ls) =>
      Object.fromEntries(ls.map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')])),
    );
    expect(Object.keys(alts).sort()).toEqual(['en-IN', 'ta-IN', 'x-default']);
    expect(alts['ta-IN']).toContain('/ta/');
    expect(alts['en-IN']).not.toContain('/ta/');

    /* The canonical must be this page, not the English one: naming the English
       twin here would ask Google to drop the Tamil page from the index. */
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical, `${path} canonical should be the Tamil page`).toContain('/ta/');
  }
});

test('the Tamil pages are in Tamil, not half-translated English', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(`/ta/${path}`);

    /* Read the visible text, minus the parts that are deliberately Latin:
       model numbers, brand names, phone numbers and measurements all stay as
       they are, because that is what is written on the machine. */
    const words = await page.evaluate(() => {
      const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const out = [];
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (skip.has(n.parentElement?.tagName)) continue;
        if (!n.parentElement?.offsetParent && n.parentElement?.tagName !== 'BODY') continue;
        out.push(n.textContent);
      }
      return out.join(' ');
    });

    const tamil = (words.match(/[\u0B80-\u0BFF]/g) || []).length;
    const latinLetters = (words.match(/[A-Za-z]/g) || []).length;
    expect(tamil, `${path} has almost no Tamil in it`).toBeGreaterThan(200);
    /* Latin is allowed and expected — but it should be the minority. A page
       that is mostly Latin letters is a page whose prose never translated. */
    expect(
      tamil / (tamil + latinLetters),
      `${path} is mostly Latin script, so its prose is still English`,
    ).toBeGreaterThan(0.5);
  }
});

test('nothing in a Tamil page 404s', async ({ page }) => {
  const broken = [];
  page.on('response', (r) => {
    if (r.status() >= 400) broken.push(`${r.status()} ${r.url()}`);
  });

  for (const path of PAGES) {
    await page.goto(`/ta/${path}`);
    await page.waitForLoadState('networkidle');
  }
  expect(broken, 'a Tamil page asked for something that is not there').toEqual([]);
});

test('the Tamil pages use the Tamil face, not a system fallback', async ({ page }) => {
  await page.goto('/ta/index.html');
  /* Saira Condensed has no Tamil glyphs at all, so a Tamil heading left on the
     display token fell through to whatever the device happened to have. The
     fix redefines the font tokens on html[lang="ta"]; this is the guard. */
  const faces = await page
    .locator('h1, h2, p')
    .first()
    .evaluate(() => {
      const of = (sel) => getComputedStyle(document.querySelector(sel)).fontFamily;
      return { h1: of('h1'), body: getComputedStyle(document.body).fontFamily };
    });
  expect(faces.h1, 'a Tamil heading must reach the Tamil face first').toMatch(/^"?Noto Sans Tamil/);
  expect(faces.body, 'Tamil body text must reach the Tamil face first').toMatch(/^"?Noto Sans Tamil/);

  /* The webfont must actually have loaded, at the weights the page asks for.
     The subset is cut from the built output, so a character added to the
     dictionary and not to the subset renders as a box. */
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [400, 500, 700].map((w) => document.fonts.check(`${w} 16px "Noto Sans Tamil"`));
  });
  expect(loaded, 'the Tamil face is missing a weight the pages use').toEqual([true, true, true]);
});

test('the language toggle goes both ways and lands on a real page', async ({ page }) => {
  /* At 430px and wider the chip is in the header bar. Narrower than 380px the
     bar cannot hold it beside the shop's name and it is in the drawer instead,
     so the route is width-dependent and this takes whichever is on offer.

     From a page one directory down, because that is where the ../ arithmetic
     can go wrong in either direction. */
  const pick = async () => {
    const inBar = page.locator('.head-row .lang-pick');
    if (await inBar.isVisible()) return inBar;
    await page.locator('#burger').click();
    const inDrawer = page.locator('.drawer .lang-pick');
    await expect(inDrawer, 'with the chip out of the bar the drawer must carry it').toBeVisible();
    return inDrawer;
  };

  await page.goto('/products/rotavator.html');
  const toTamil = await pick();
  await expect(toTamil).toHaveAttribute('lang', 'ta');
  await toTamil.click();
  await expect(page).toHaveURL(/\/ta\/products\/rotavator\.html$/);
  expect(await page.locator('html').getAttribute('lang')).toBe('ta');

  const back = await pick();
  await expect(back).toHaveText('English');
  await back.click();
  await expect(page).toHaveURL(/\/products\/rotavator\.html$/);
  expect(await page.locator('html').getAttribute('lang')).toBe('en');
});

test('the chip is reachable at every phone width, in the bar or the drawer', async ({ page }) => {
  /* The point of the drawer copy: a visitor must never be left without a way
     to switch, at any width. 320px is the narrowest phone worth supporting and
     is where the bar gives the chip up. */
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/index.html');
    const inBar = await page.locator('.head-row .lang-pick').isVisible();
    if (!inBar) await page.locator('#burger').click();
    await expect(
      page.locator(inBar ? '.head-row .lang-pick' : '.drawer .lang-pick'),
      `at ${width}px there is no way to switch language`,
    ).toBeVisible();
  }
});

test('the Tamil search panel answers in Tamil and in English', async ({ page }) => {
  await page.goto('/ta/index.html');
  /* The index the panel fetches must be the Tamil one. If data-base sent it to
     the English index, the results would be English and their links would
     leave the Tamil tree — which is the whole reason /ta/ has its own file. */
  const index = await page.evaluate(async () => {
    const r = await fetch(new URL('search.json', location.href).href);
    return r.ok ? r.json() : null;
  });
  expect(index, 'the Tamil tree should serve its own search index').not.toBeNull();
  const titles = index.map((r) => r.t).join(' ');
  expect((titles.match(/[\u0B80-\u0BFF]/g) || []).length, 'the index is not translated')
    .toBeGreaterThan(50);

  /* Every result must point inside the Tamil tree once resolved. */
  const base = await page.locator('body').getAttribute('data-base');
  expect(index.every((r) => !r.u.startsWith('/') && !/^https?:/.test(r.u))).toBe(true);
  expect(base === null || base === '').toBe(true);

  /* The English words are kept as keywords, so someone typing "rotavator" on
     a Tamil page still finds the rotavator. */
  const withEnglish = index.filter((r) => /[A-Za-z]{4,}/.test(r.x || ''));
  expect(withEnglish.length, 'the Tamil index dropped its English keywords')
    .toBeGreaterThan(index.length / 2);
});
