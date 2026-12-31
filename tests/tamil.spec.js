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
  await expect(page).toHaveURL(/\/ta\/products\/rotavator$/);
  expect(await page.locator('html').getAttribute('lang')).toBe('ta');

  const back = await pick();
  await expect(back).toHaveText('English');
  await back.click();
  await expect(page).toHaveURL(/\/products\/rotavator$/);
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

/* Every Tamil page, at the narrowest width worth supporting.
 *
 * Tamil sets wider than English — the same sentence in words two and three
 * times as long, with far fewer places a line may break. The hero headline ran
 * 58px off the side of a 375px phone before the display sizes were brought
 * down for lang="ta", and nothing in the build or the English suite could have
 * seen it: the English page at the same width is fine.
 *
 * This walks the whole Tamil tree rather than a sample, because the fault is
 * per-string — one long compound in one heading on one page is all it takes.
 */
test('no Tamil page runs off the side of a phone', async ({ page }) => {
  /* This one loads 42 pages — every Tamil page and its English twin — so the
     30s default is not enough for it when the rest of the suite is running
     alongside and the machine is busy. It timed out once at the default while
     passing on its own, which is the worst kind of flake: a real failure and a
     false one look identical. The budget is generous on purpose; the test is
     not waiting on anything, it is simply doing 42 navigations. */
  test.setTimeout(240_000);
  await page.goto('/index.html');
  const paths = await page.evaluate(async () => {
    const r = await fetch('/sitemap.xml');
    const xml = await r.text();
    return [...xml.matchAll(/<loc>[^<]*?\/ta\/([^<]*)<\/loc>/g)].map((m) => m[1] || 'index.html');
  }).catch(() => null) ?? [];

  const pages = paths.length ? paths : ['index.html'];
  expect(pages.length, 'the sitemap should list the Tamil tree').toBeGreaterThan(15);

  /* Measured against the English twin rather than against zero. Some pages are
     wider than a phone in both languages and always were — the brochure is an
     A4 print sheet, and a couple of spec tables sit in sideways scrollers that
     report a pixel or two. Those are not this test's business. What it is
     looking for is a page that overflows in Tamil and does not in English,
     which is the signature of text that grew when it was translated. */
  const measure = async (url) => {
    await page.goto(url);
    return page.evaluate(() => {
      const doc = document.documentElement;
      const out = { doc: doc.scrollWidth - doc.clientWidth, items: [] };
      for (const e of document.querySelectorAll('h1,h2,h3,p,li,.btn,.chip,.eyebrow,b,strong')) {
        if (e.className.toString().includes('sr-only')) continue;
        if (['auto', 'scroll'].includes(getComputedStyle(e).overflowX)) continue;
        let p = e.parentElement, scroller = false;
        while (p && !scroller) {
          if (['auto', 'scroll'].includes(getComputedStyle(p).overflowX)) scroller = true;
          p = p.parentElement;
        }
        if (scroller) continue;
        const over = e.scrollWidth - e.clientWidth;
        if (over > 2) out.items.push(`${e.tagName}.${e.className.toString().split(' ')[0]} +${over}px "${e.textContent.trim().slice(0, 24)}"`);
      }
      return out;
    });
  };

  const faults = [];
  for (const path of pages) {
    const ta = await measure(`/ta/${path}`);
    const en = await measure(`/${path}`);
    /* a few px of slack: a different script lands on different sub-pixel
       rounding, and that is not a layout fault */
    if (ta.doc > en.doc + 4) {
      faults.push(`ta/${path}: ${ta.doc}px past the window, where the English page is ${en.doc}px`);
    }
    for (const i of ta.items.slice(0, 3)) if (!en.items.length) faults.push(`ta/${path}: ${i}`);
  }
  expect(faults, 'Tamil text is overflowing its box').toEqual([]);
});

/* The Tamil menu words are wider than the English ones. At 1150px they were
 * drawn over the shop's name, at 930px the footer pushed the page sideways, and
 * the headline left Call and WhatsApp below the first screen. */
test('the Tamil home page holds together from phone to desktop', async ({ page }) => {
  for (const width of [360, 390, 720, 768, 860, 930, 1000, 1080, 1150, 1280, 1366, 1440]) {
    await page.setViewportSize({ width, height: width < 700 ? 800 : 720 });
    await page.goto('/ta/index.html');
    const seen = await page.evaluate(() => {
      const box = (e) => e.getBoundingClientRect();
      const drawn = (e) => e && getComputedStyle(e).display !== 'none';
      const nav = document.querySelector('.site-head .nav');
      const name = [...document.querySelectorAll('.site-head .mark-logo, .site-head .mark-since')]
        .filter((e) => box(e).width);
      const next = drawn(nav) ? nav.querySelector('a') : null;
      return {
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        gap: next ? box(next).left - Math.max(...name.map((e) => box(e).right)) : null,
        menu: drawn(document.querySelector('#burger')),
        buttons: Math.max(...[...document.querySelectorAll('.slide.is-active .cta-row .btn')]
          .map((e) => box(e).bottom)),
        height: innerHeight,
      };
    });
    expect(seen.sideways, `the page scrolls sideways at ${width}px`).toBeLessThanOrEqual(0);
    if (seen.gap !== null) expect(seen.gap, `the menu covers the name at ${width}px`).toBeGreaterThan(8);
    expect(seen.menu, `no Menu button at ${width}px`).toBe(true);
    expect(seen.buttons, `Call and WhatsApp are off the first screen at ${width}px`)
      .toBeLessThanOrEqual(seen.height);
  }
});

/* On a wide screen the button was drawn but its panel was switched off, so a
 * press opened nothing and stopped the page scrolling. */
test('the Menu button opens the menu on a desktop, in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const path of ['/index.html', '/ta/index.html']) {
    await page.goto(path);
    await page.locator('#burger').click();
    await expect(page.locator('#drawer'), `${path}: Menu opened nothing`).toBeVisible();
    await expect(page.locator('#burger')).toHaveText(path.startsWith('/ta/') ? 'மூடு' : 'Close');
    const bar = await page.locator('#burger').boundingBox();
    const panel = await page.locator('#drawer').boundingBox();
    expect(panel.y, `${path}: the menu covers its own close button`).toBeGreaterThanOrEqual(bar.y + bar.height);
    await page.keyboard.press('Escape');
    await expect(page.locator('#drawer')).toBeHidden();
  }
});

/* The words the scripts write are not in the HTML, so the build cannot
 * translate them. Each was still English on a Tamil page until this test. */
test('messages that appear while using a Tamil page are in Tamil', async ({ page }) => {
  const tamil = /[\u0B80-\u0BFF]/;
  // names and model numbers may stay in Latin script; ordinary words may not
  const english = /(?<![\w-])[a-z]{3,}(?![\w-])/;
  await page.addInitScript(() => {
    window.__opened = [];
    window.__allow = true;
    window.open = (url) => { window.__opened.push(url); return window.__allow ? {} : null; };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() } });
  });

  await page.goto('/ta/contact.html');
  const copy = page.locator('.copy').first();
  const before = await copy.innerText();
  await copy.click();
  await expect(copy).toHaveText('நகலானது');
  await expect(copy).toHaveText(before, { timeout: 4000 });

  const note = page.locator('#form-note');
  const send = page.locator('#enquiry button[type="submit"]');
  await page.fill('#f-name', 'முருகன்');
  await page.fill('#f-phone', '9876543210');
  for (const [mode, allow] of [['buy', true], ['buy', false], ['fix', true]]) {
    await page.locator(`label[for="mode-${mode}"]`).click();
    await page.evaluate((a) => { window.__allow = a; }, allow);
    await send.click();
    await expect(note).toContainText('9876543210');
    const said = await note.innerText();
    expect(said).toMatch(tamil);
    expect(said, `${mode}: English in the form's message`).not.toMatch(english);
    const sent = await page.evaluate(() => new URL(window.__opened.at(-1)).searchParams.get('text'));
    expect(sent, `${mode}: English in the WhatsApp message`).not.toMatch(english);
    expect(sent).toContain('முருகன்');
  }

  await page.keyboard.press('Escape');
  await page.locator('#burger').click();
  await page.locator('.drawer-search').click();
  const hint = page.locator('#search-hint');
  await page.locator('#search-input').fill('zzzz');
  await expect(hint).toContainText('எதுவும் கிடைக்கவில்லை');
  await page.locator('#search-input').fill('baler');
  await expect(hint).toContainText('முடிவு');
  await page.locator('#search-input').fill('');
  await expect(hint).toHaveText(tamil);

  await page.goto('/ta/index.html');
  for (const [button, status] of [['#slide-next', '#slide-status'], ['#voice-next', '#voice-status']]) {
    // a single review ships without controls
    if (!(await page.locator(button).count())) continue;
    await page.locator(button).evaluate((b) => b.click());
    await expect(page.locator(status)).toHaveText(tamil);
    expect(await page.locator(status).textContent()).not.toMatch(english);
  }
  for (const id of ['#slide-pause', '#voice-pause']) {
    if (!(await page.locator(id).count())) continue;
    for (let press = 0; press < 2; press++) {
      await page.locator(id).evaluate((b) => b.click());
      expect(await page.locator(id).getAttribute('aria-label')).toMatch(tamil);
    }
  }
});

test('every result in the Tamil search is described in Tamil', async ({ page }) => {
  await page.goto('/ta/index.html');
  const index = await page.evaluate(async () => (await fetch('search.json')).json());
  expect(index.filter((r) => r.s && !/[\u0B80-\u0BFF]/.test(r.s)).map((r) => r.s)).toEqual([]);
  expect(index.some((r) => 'parts' in r), 'the build-only field shipped').toBe(false);
});

/* A long Tamil word in a narrow column is cut in the middle rather than
   overflowing, so the sideways-scroll test never sees it. */
test('no Tamil heading breaks in the middle of a word', async ({ page }) => {
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/ta/about', '/ta/products', '/ta/subsidy', '/ta/contact', '/ta/branches', '/ta/products/power-tiller', '/ta/products/cultivator', '/ta/products/blades', '/ta/products/tipper', '/ta/guides', '/ta/guides/choosing-a-power-tiller', '/ta/guides/matching-rotavator-blades', '/ta/guides/pto-540-or-1000', '/ta/guides/sizing-a-rotavator', '/ta/guides/tiller-rotavator-or-cultivator']) {
      await page.goto(path);
      const cut = await page.evaluate(() => {
        const out = [];
        for (const h of document.querySelectorAll('main h1, main h2, main h3')) {
          const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const n = walk.currentNode;
            for (const m of n.data.matchAll(/\S+/g)) {
              if (m[0].includes('-')) continue;
              const r = document.createRange();
              r.setStart(n, m.index);
              r.setEnd(n, m.index + m[0].length);
              if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) out.push(m[0]);
            }
          }
        }
        return out;
      });
      expect(cut, `${path} at ${width}px`).toEqual([]);
    }
  }
});
