import { test, expect } from '@playwright/test';

/**
 * Every assertion here corresponds to a bug this site actually shipped at some
 * point: a table that pushed the page sideways, a menu the bottom bar covered,
 * Copy buttons too small for a thumb, a header button that reappeared on
 * phones, and a 404 that arrived unstyled from a deep path.
 */

const PAGES = [
  '/index.html',
  '/products.html',
  '/about.html',
  '/branches.html',
  '/contact.html',
  '/404.html',
  '/products/power-tiller.html',
  '/products/round-baler.html',
  '/products/rotavator.html',
  '/products/cultivator.html',
  '/products/tipper.html',
  '/products/water-tanker.html',
  '/products/mulcher.html',
];

for (const path of PAGES) {
  test(`${path} does not scroll sideways`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'horizontal overflow in CSS pixels').toBe(0);
  });

  test(`${path} has thumb-sized controls`, async ({ page }) => {
    await page.goto(path);
    const tooSmall = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('a,button,input,select,textarea')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        let r = el.getBoundingClientRect();
        let measured = el.className || el.tagName;
        if (!r.width || !r.height) continue;
        // the wordmark is a wide secondary target and is allowed to be shorter
        if (el.classList.contains('mark')) continue;
        // A control deliberately out of sight behind its own label — the
        // radio inside each mode pill is 1px by design — is not the thing a
        // thumb aims at. The label is, so that is what gets measured. Not
        // skipped: `label` is not in the selector above, so skipping it would
        // leave the pill unchecked by anything.
        if (r.width <= 1 && r.height <= 1 && el.labels && el.labels.length) {
          const lr = [...el.labels]
            .map((l) => l.getBoundingClientRect())
            .find((b) => b.width > 1 && b.height > 1);
          if (!lr) continue;
          r = lr;
          measured = 'LABEL for ' + (el.id || el.name || el.tagName);
        }
        // A link that stretches a layer over its card is as big as the card,
        // whatever its own text box measures, so that is what a thumb hits.
        const stretched =
          getComputedStyle(el, '::after').position === 'absolute' &&
          getComputedStyle(el, '::after').inset === '0px';
        if (stretched) {
          const box = el.closest('.p-range, .s-guide, .job, .dist');
          if (box) r = box.getBoundingClientRect();
        }
        if (r.height < 44) out.push(`${measured} ${Math.round(r.height)}px`);
      }
      return [...new Set(out)];
    });
    expect(tooSmall, 'controls under 44px tall').toEqual([]);
  });
}

test('the menu covers the page and hides the bottom bar', async ({ page }) => {
  await page.goto('/products.html');
  const drawer = page.locator('#drawer');
  const burger = page.locator('#burger');

  await expect(drawer).toBeHidden();
  await burger.click();

  await expect(drawer).toBeVisible();
  await expect(burger).toHaveText('Close');

  const state = await page.evaluate(() => {
    const d = document.getElementById('drawer');
    return {
      position: getComputedStyle(d).position,
      opacity: getComputedStyle(d).backgroundColor,
      bottom: Math.round(d.getBoundingClientRect().bottom),
      viewport: document.documentElement.clientHeight,
      bodyOverflow: getComputedStyle(document.body).overflow,
    };
  });
  expect(state.position, 'drawer must overlay, not push the page').toBe('fixed');
  expect(state.bottom, 'drawer must end inside the screen').toBeLessThanOrEqual(state.viewport);
  expect(state.bodyOverflow, 'page behind must not scroll').toBe('hidden');
  // 0.76 was see-through enough for page text to read through the panel
  const alpha = Number(/rgba?\([^)]*?,\s*([\d.]+)\s*\)/.exec(state.opacity)?.[1] ?? 1);
  expect(alpha, 'panel must be near-opaque').toBeGreaterThanOrEqual(0.9);

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('Enquire is reachable from the phone header', async ({ page }) => {
  await page.goto('/index.html');
  // the bottom bar that used to carry it is gone, so the header is now the
  // only way to the enquiry form short of opening the menu
  await expect(page.locator('.head-call')).toBeVisible();
  // the wordmark is the crest image now, so "not truncated" means it fits
  // inside the header pill rather than running off the side of it
  const fits = await page.evaluate(() => {
    const logo = document.querySelector('.mark-logo');
    const bar = logo.closest('header') || document.querySelector('.nav-top');
    const l = logo.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    return { over: Math.round(l.right - b.right), w: Math.round(l.width) };
  });
  expect(fits.w, 'the crest should actually be drawn').toBeGreaterThan(60);
  expect(fits.over, 'the crest must not overflow the header').toBeLessThanOrEqual(0);
});

test('the carousel advances and its dot follows', async ({ page }) => {
  await page.goto('/index.html');
  // autoplay runs every 7s, so compare against whatever is showing right now
  // rather than assuming slide 0
  const state = () =>
    page.evaluate(() => ({
      slide: [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-active')),
      dot: [...document.querySelectorAll('.dot')].findIndex((d) => d.getAttribute('aria-selected') === 'true'),
    }));

  const before = await state();
  // the control row sits off the photograph and only takes pointer events
  // once something inside it has focus, which is how a keyboard user gets it
  await page.locator('#slide-next').focus();
  await page.locator('#slide-next').click();
  await expect.poll(async () => (await state()).slide).not.toBe(before.slide);

  const after = await state();
  expect(after.dot, 'the selected dot must track the slide').toBe(after.slide);
  await expect(page.locator('.dot[aria-selected="true"]')).toHaveCount(1);
});

test('the slideshow can be stopped and announces itself', async ({ page }) => {
  await page.goto('/index.html');
  const pause = page.locator('#slide-pause');
  await pause.focus(); // hidden until focused, so the photograph stays clean
  await expect(pause).toHaveAttribute('aria-label', 'Pause the slideshow');

  await pause.click();
  await expect(pause).toHaveAttribute('aria-label', 'Play the slideshow');

  // nothing may move again on its own: autoplay is 7s, so 9 is past a tick
  const frozen = await page.evaluate(() =>
    [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-active')));
  await page.waitForTimeout(9000);
  const still = await page.evaluate(() =>
    [...document.querySelectorAll('.slide')].findIndex((s) => s.classList.contains('is-active')));
  expect(still, 'paused slideshow must not advance').toBe(frozen);

  // a screen reader needs to be told the slide changed
  await page.locator('#slide-next').click();
  await expect(page.locator('#slide-status')).toContainText(/Slide \d of 3/);
});

test('the enquiry form builds a message', async ({ page }) => {
  await page.goto('/contact.html');
  await page.fill('#f-name', 'Murugan');
  await page.fill('#f-phone', '9876543210');
  await page.click('#enquiry button[type="submit"]');

  const note = page.locator('#form-note');
  await expect(note).toHaveClass(/form-ok/);
  await expect(note).toContainText('Enquiry for Ponnar Sankar Tractor Spares');
  await expect(note).toContainText('Murugan');
});

test('the form asks for the details it needs', async ({ page }) => {
  await page.goto('/contact.html');
  await page.click('#enquiry button[type="submit"]');
  await expect(page.locator('#form-note')).toContainText('name and phone number');
});

test('the 404 is styled when served from a deep path', async ({ page }) => {
  const response = await page.goto('/products/no-such-machine.html');
  expect(response.status()).toBe(404);

  // an unstyled page means <base> did not resolve the stylesheet
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(background).not.toBe('rgba(0, 0, 0, 0)');
  await expect(page.locator('.head-row')).toBeVisible();
  await expect(page.locator('.link-row a').first()).toBeVisible();
});

test('a customer film plays, and none is fetched before it is asked for', async ({ page }) => {
  // Unique URLs, not request count: a video is fetched with range requests,
  // so one film can legitimately be several requests, and how many depends on
  // how fast it buffers. What matters is which films were fetched at all.
  const videoRequests = new Set();
  page.on('request', (r) => { if (r.url().endsWith('.mp4')) videoRequests.add(r.url()); });

  await page.goto('/about.html');
  const films = page.locator('.vreview-play');
  await expect(films, 'the films replaced the photo gallery').toHaveCount(5);
  // thirty megabytes sits behind these posters. Nothing may touch it until a
  // visitor asks: the whole point of shipping a poster and a link.
  expect([...videoRequests], 'no video may be fetched on page load').toEqual([]);

  // without scripting the link still plays the file, so it must be a real href
  await expect(films.first()).toHaveAttribute('href', /review-1\.mp4$/);

  await films.first().click();
  const player = page.locator('.vreview video');
  await expect(player).toBeVisible();

  /* What matters here is that the browser can DECODE the file. One of the
     five arrived as HEVC, which Chrome cannot play, and the symptom is an
     element that sits there reporting no size.

     Two earlier spellings of this were flaky, and both for the same reason —
     they waited on things that are not the codec. Polling videoWidth raced a
     7.6MB body over a static server shared by every worker, and currentTime
     only moves if autoplay is actually permitted. Metadata is the honest
     signal and the cheap one: the files are written with the index at the
     front, so it arrives in the first few KB, and an unplayable codec fails
     here outright rather than slowly. */
  await player.evaluate(
    (v) => (v.readyState >= 1
      ? Promise.resolve()
      : new Promise((resolve, reject) => {
        v.addEventListener('loadedmetadata', resolve, { once: true });
        v.addEventListener('error', () => reject(new Error('the browser refused the file')), { once: true });
      })),
    null,
    { timeout: 30000 },
  );
  const state = await player.evaluate((v) => ({
    w: v.videoWidth, h: v.videoHeight, err: v.error && v.error.code,
  }));
  expect(state.err, 'the browser reported a media error').toBeFalsy();
  expect(state.w, 'the film decoded to no width, so its codec is unsupported').toBeGreaterThan(0);
  expect(state.h).toBeGreaterThan(0);

  expect([...videoRequests].map((u) => u.split('/').pop()), 'only the film that was pressed')
    .toEqual(['review-1.mp4']);
});

test('fonts are self-hosted and each weight is its own shape', async ({ page }) => {
  const external = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) external.push(r.url());
  });

  await page.goto('/index.html');
  await page.evaluate(() => document.fonts.ready);
  expect(external, 'no third-party requests').toEqual([]);

  // a heavier weight must put more ink on the canvas; declaring one file for
  // several weights silently renders them all identically
  const ink = await page.evaluate(() => {
    const measure = (family, weight) => {
      const c = document.createElement('canvas');
      c.width = 420; c.height = 90;
      const x = c.getContext('2d');
      x.font = `${weight} 64px "${family}"`;
      x.fillText('Harvest', 4, 66);
      const d = x.getImageData(0, 0, 420, 90).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++;
      return n;
    };
    return {
      saira: [600, 700, 800].map((w) => measure('Saira Condensed', w)),
      plex: [400, 600].map((w) => measure('IBM Plex Sans', w)),
    };
  });
  expect(ink.saira[1], 'Saira 700 heavier than 600').toBeGreaterThan(ink.saira[0]);
  expect(ink.saira[2], 'Saira 800 heavier than 700').toBeGreaterThan(ink.saira[1]);
  expect(ink.plex[1], 'Plex 600 heavier than 400').toBeGreaterThan(ink.plex[0]);

  // Tamil must come from the Tamil font, not a fallback
  await page.goto('/products.html');
  const tamil = page.locator('.ta').first();
  await expect(tamil).toHaveText(/[஀-௿]/);
  const family = await tamil.evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toContain('Noto Sans Tamil');
});

test('the active dot fills towards the next slide, and empties when stopped', async ({ page }) => {
  await page.goto('/index.html');
  // scaleX of the bar inside whichever dot is selected
  const filled = () =>
    page.evaluate(() => {
      const bar = document.querySelector('.dot[aria-selected="true"] .dot-fill');
      if (!bar) return -1;
      return new DOMMatrix(getComputedStyle(bar).transform).a;
    });

  await expect(page.locator('.slide-nav')).toHaveClass(/has-fill/);
  await expect.poll(filled, { message: 'the bar should be growing' }).toBeGreaterThan(0.2);

  // stopping the slideshow has to stop the clock it is drawing
  await page.locator('#slide-pause').focus();
  await page.locator('#slide-pause').click();
  await expect.poll(filled, { message: 'a stopped bar shows no time running' }).toBe(0);
  await page.waitForTimeout(1500);
  expect(await filled(), 'and it must stay empty').toBe(0);
});

test('a slide shows its photograph from the first frame', async ({ page }) => {
  await page.goto('/index.html');
  // The cover that used to lift away over six seconds is gone: a slide is not
  // supposed to open on anything. Both halves are checked, because the easy
  // mistake is to delete the animation and leave the cover sitting there at
  // full opacity, which would hide the picture for good.
  await page.locator('#slide-pause').focus();
  await page.locator('#slide-pause').click();
  await page.locator('#slide-next').click();

  const cover = await page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.slide.is-active'), '::before');
    return { name: cs.animationName, content: cs.content, opacity: Number(cs.opacity) };
  });
  expect(cover.name, 'no slide may run an opening animation').toBe('none');
  // with the rule gone the pseudo-element is not generated at all; if some
  // later change brings one back, it must at least not cover the picture
  if (cover.content !== 'none') expect(cover.opacity).toBe(0);

  // the headline still has something dark to sit on
  const left = await page.evaluate(
    () => getComputedStyle(document.querySelector('.slide.is-active'), '::after').backgroundImage);
  expect(left, 'a permanent scrim must remain under the text').toContain('gradient');
});


test('phones are served a resized variant, never the original source', async ({ page }) => {
  await page.goto('/index.html');
  // The hero runs full width, so this phone (412 CSS px at 3x) needs about
  // 1236px and rightly takes the 1440 file. What must never happen is the
  // unsized original going out — hero-baler.webp is 1536px and every byte
  // over 1440 of it is one no phone can draw. Over-fetching in the other
  // direction is caught by the three-times-density tests below, which hold
  // every image on the page to twice the pixels it is drawn at.
  await expect
    .poll(() => page.evaluate(() => document.querySelector('.slide-img').currentSrc),
      { message: 'hero should come from a resized variant' })
    .toMatch(/-(480|720|960|1440)\.webp$/);
});

/* A `sizes` hint that overstates how wide an image is drawn makes the browser
 * fetch a bigger file than it can use, and nothing looks wrong — the picture
 * is simply heavier than it needed to be. That is how the product cards ended
 * up pulling the 1440px file, 43KB each, for a card drawn at 284, after they
 * changed from a grid to a fixed-width rail and the old viewport formula was
 * left describing the grid.
 *
 * So: no image may arrive with more than twice the pixels it draws. Twice,
 * not once, because the variants are 480/720/960/1440 and the right file is
 * often the next one up from exactly enough.
 */
/* Pinned to three times density, because that is the phone this is for and
   because the waste only shows there: at two times, the old card hint asked
   for 668px and got the 720 file, which is near enough to right. At three it
   asked for 1002 and got 1440. */
test.describe('at three times density', () => {
  test.use({ deviceScaleFactor: 3 });

for (const path of ['/index.html', '/products/power-tiller.html', '/products/blades.html']) {
  test(`${path} does not fetch pixels it cannot draw`, async ({ page }) => {
    await page.goto(path);
    // bring everything in: this is about which file was chosen, not about when
    await page.evaluate(() => {
      for (const i of document.querySelectorAll('img[loading="lazy"]')) i.loading = 'eager';
      for (const i of document.querySelectorAll('img[data-src]')) {
        if (i.dataset.srcset) i.srcset = i.dataset.srcset;
        i.src = i.dataset.src;
      }
    });
    await page.waitForLoadState('networkidle');

    const wasteful = await page.evaluate(() => {
      const out = [];
      const dpr = window.devicePixelRatio || 1;
      for (const img of document.querySelectorAll('img[srcset]')) {
        const drawn = img.getBoundingClientRect().width;
        if (!drawn) continue;
        // naturalWidth is no use here: with w descriptors the browser divides
        // it by the density it worked out from `sizes`, so the 1440px file
        // reported 334 — exactly the number the wrong hint had asked for, and
        // so exactly the number that hides the mistake. The variants are named
        // by their real width, so read it off the file that was chosen.
        const picked = /-(\d+)\.webp$/.exec(img.currentSrc || '');
        if (!picked) continue;
        const file = Number(picked[1]);

        // No threshold: the right file is the smallest variant that covers
        // what is drawn, and any other answer means `sizes` is describing a
        // layout the page no longer has. A threshold would have to be loose
        // enough to let 1440-for-852 through, which is the bug.
        const offered = [...(img.srcset || '').matchAll(/-(\d+)\.webp\s+\1w/g)]
          .map((m) => Number(m[1]))
          .sort((a, b) => a - b);
        if (!offered.length) continue;
        const needed = drawn * dpr;
        const right = offered.find((w) => w >= needed) ?? offered[offered.length - 1];

        // Only over-serving. Under-serving is a choice this site makes on
        // purpose — the full-bleed photographs sit under a near-opaque
        // gradient, so they are told to fetch fewer pixels than the screen
        // could show, and SIZES says so. Fetching MORE than can be drawn is
        // never on purpose.
        if (file > right) {
          out.push(
            `${(img.currentSrc || '').split('/').pop()}: took ${file}px for ${Math.round(
              drawn,
            )}px drawn at ${dpr}x, when ${right}px covers it`,
          );
        }
      }
      return [...new Set(out)];
    });
    expect(wasteful, 'images fetched bigger than they are drawn').toEqual([]);
  });
}
});

/* The home page was once eighteen phone screens and the blades page twenty-
   seven. The limits leave room for a new section or a few more blades, not
   for going back to that. */
test('the long pages stay a reasonable length on a phone', async ({ page }) => {
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  await page.goto('/');
  expect(await height(), 'home').toBeLessThan(13000);
  await page.goto('/products/blades');
  expect(await height(), 'blades').toBeLessThan(13000);
});

test('every blade shows its fitting sizes without scrolling sideways', async ({ page }) => {
  for (const path of ['/products/blades', '/ta/products/blades']) {
    await page.goto(path);
    const r = await page.evaluate(() => [...document.querySelectorAll('.sizes .table-scroll')].map((t) => ({
      name: t.closest('.model').querySelector('h3').textContent,
      over: t.scrollWidth - t.clientWidth,
      columns: [...t.querySelectorAll('th')].filter((h) => h.offsetParent).length,
    })));
    expect(r.length).toBe(13);
    for (const t of r) {
      expect(t.over, `${path} ${t.name}: sizes run off the card`).toBeLessThanOrEqual(1);
      expect(t.columns, `${path} ${t.name}: size, thickness, hole, centre, weight`).toBe(5);
    }
    const jumps = await page.locator('.jump a').evaluateAll((as) => as.map((a) => !!document.querySelector(a.getAttribute('href'))));
    expect(jumps, `${path}: jump links`).toEqual([true, true, true]);
  }
});

test('the guide that compares the tillers fits its table on a phone', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ['/guides/choosing-a-power-tiller', '/ta/guides/choosing-a-power-tiller']) {
      await page.goto(path);
      const over = await page.locator('.g-table .table-scroll').evaluate((t) => t.scrollWidth - t.clientWidth);
      expect(over, `${path} at ${width}px`).toBeLessThanOrEqual(1);
      // a one-word label on two lines has been cut in the middle
      const cut = await page.locator('.g-table :is(th:not(:first-child), td)').evaluateAll((cells) => cells
        .filter((c) => !/[\s-]/.test(c.textContent.trim()) && c.textContent.trim())
        .filter((c) => {
          const r = document.createRange();
          r.selectNodeContents(c);
          return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1;
        })
        .map((c) => c.textContent));
      expect(cut, `${path} at ${width}px`).toEqual([]);
    }
  }
});

/* The two-to-a-row boxes held every English word and not every Tamil one,
   and it showed first on the narrowest phones. */
test('nothing runs off the side of a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/ta/', '/products', '/ta/products', '/products/blades', '/ta/products/blades', '/ta/branches']) {
    await page.goto(path);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, path).toBeLessThanOrEqual(0);
  }
});
