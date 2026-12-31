import { test, expect } from '@playwright/test';

/**
 * The parts of the page a phone never shows, and so the phone suite could
 * never guard: the social rail (1300px and up), the products dropdown in the
 * header, and the things that only happen under a pointer.
 */

test('the social rail opens only the name under the pointer', async ({ page }) => {
  await page.goto('/index.html');
  const rail = page.locator('.social-rail');
  const pills = rail.locator('a');
  await expect(rail).toBeVisible();
  await expect(pills).toHaveCount(6);

  const widths = () => pills.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(new Set(await widths()).size, 'all six start as round marks').toBe(1);

  await pills.nth(2).hover();
  // the pill unfolds on a spring, so wait for it rather than measuring mid-way
  await expect.poll(async () => (await widths())[2], { message: 'the hovered pill should grow' })
    .toBeGreaterThan(90);
  const open = await widths();
  // the bug this guards: without justify-items:end the grid column takes the
  // widest child and all six stretch together
  expect(open.filter((w) => w > 90), 'only one may be open').toHaveLength(1);
});

test('the rail is gone on a narrower desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('.social-rail')).toBeHidden();
});

test('the products dropdown opens on hover and lists every machine', async ({ page }) => {
  await page.goto('/index.html');
  const menu = page.locator('.has-menu .nav-menu');
  await expect(menu).toBeHidden();

  await page.locator('.has-menu > a, .has-menu .nav-top').first().hover();
  await expect(menu).toBeVisible();
  expect(await menu.locator('a').count()).toBeGreaterThanOrEqual(7);
});

test('a product card lifts and lights under the pointer', async ({ page }) => {
  await page.goto('/products.html');
  const card = page.locator('.card').first();
  await card.scrollIntoViewIfNeeded();

  const glow = () => card.evaluate((el) => getComputedStyle(el, '::after').opacity);
  expect(await glow(), 'unlit until the pointer arrives').toBe('0');

  await card.hover();
  await expect.poll(glow, { message: 'the card should light up' }).toBe('1');
  const lifted = await card.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f);
  expect(lifted, 'and lift off the page').toBeLessThan(-2);

  // the light follows the pointer rather than sitting in the middle
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  const a = await card.evaluate((el) => el.style.getPropertyValue('--mx'));
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.8);
  const b = await card.evaluate((el) => el.style.getPropertyValue('--mx'));
  expect(a).not.toBe(b);
});

test('the enquiry form addresses the branch that was chosen', async ({ page }) => {
  await page.goto('/contact.html');

  // every branch must carry a number, or the enquiry goes nowhere
  const numbers = await page.locator('#f-branch option').evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-wa')));
  expect(numbers.length, 'one option per branch').toBeGreaterThan(1);
  expect(numbers.every((n) => /^\+91\d{10}$/.test(n || '')), `got ${numbers}`).toBe(true);

  await page.fill('#f-name', 'Murugan');
  await page.fill('#f-phone', '9876543210');
  await page.selectOption('#f-branch', { index: 1 });

  // submitting opens WhatsApp; catch the new tab rather than following it
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.click('#enquiry button[type="submit"]'),
  ]);
  // wa.me redirects to api.whatsapp.com, so match on what both carry: the
  // number and the message, wherever each one puts them
  const url = new URL(popup.url());
  expect(url.host, url.href).toMatch(/^(wa\.me|api\.whatsapp\.com)$/);
  const wanted = numbers[1].replace('+', '');
  expect(url.pathname + ' ' + url.search, 'addressed to the chosen branch').toContain(wanted);
  const text = url.searchParams.get('text');
  expect(text).toContain('Murugan');
  expect(text).toContain('9876543210');
  await popup.close();
});

test('every page states its own address and a share image', async ({ page }) => {
  for (const path of ['/index.html', '/products.html', '/products/rotavator.html']) {
    await page.goto(path);
    const meta = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel=canonical]')?.href,
      ogUrl: document.querySelector('meta[property="og:url"]')?.content,
      ogImage: document.querySelector('meta[property="og:image"]')?.content,
      icon: document.querySelector('link[rel=icon]')?.href,
    }));
    expect(meta.canonical, `${path} canonical`).toBeTruthy();
    expect(meta.ogUrl, `${path} og:url must match canonical`).toBe(meta.canonical);
    expect(meta.ogImage, `${path} og:image`).toMatch(/share-card\.jpg$/);
    expect(meta.icon, `${path} icon`).toMatch(/icon\.svg$/);
  }

  // the two files those tags promise have to exist
  for (const asset of ['/assets/share-card.jpg', '/assets/icon.svg', '/assets/apple-touch-icon.png']) {
    const res = await page.request.get(asset);
    expect(res.status(), asset).toBe(200);
  }
});

test('the business and all its shops are in the structured data', async ({ page }) => {
  await page.goto('/index.html');
  const data = await page.evaluate(() =>
    JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent));

  expect(data['@type']).toBe('AutoPartsStore');
  // one node per branch card on /branches, less the head office, which is the
  // top-level business rather than a child of it
  await page.goto('/branches.html');
  // .soon is the "more branches coming" placeholder, not a shop
  const cards = await page.locator('.branch:not(.soon):not(.area)').count();
  await page.goto('/index.html');
  expect(data.subOrganization, 'every branch but the head office').toHaveLength(cards - 1);

  const addresses = [data.address, ...data.subOrganization.map((b) => b.address)];
  for (const a of addresses) {
    // a street is not known for every branch; a town always is, and an empty
    // string in either field is worse than leaving it out
    expect(a.addressLocality, JSON.stringify(a)).toBeTruthy();
    expect(a.streetAddress ?? 'absent', JSON.stringify(a)).not.toBe('');
    expect(a.addressCountry).toBe('IN');
  }
  // a postcode that kept its dash would be read as part of the town
  for (const a of addresses) {
    if (a.postalCode) expect(a.postalCode).toMatch(/^\d{6}$/);
    expect(a.addressLocality).not.toContain('—');
  }
});

test('the header and footer crests actually render', async ({ page }) => {
  await page.goto('/index.html');
  const marks = page.locator('.mark-logo');
  await expect(marks, 'one in the header, one in the footer').toHaveCount(2);

  // a 200 is not enough: served under the wrong content type the browser
  // fetches the file happily and then refuses to decode it, so the badge is
  // a blank gap. decode() is the only check that catches that.
  for (const img of await marks.all()) {
    const src = await img.getAttribute('src');
    const verdict = await img.evaluate(async (el) => {
      try {
        await el.decode();
        return 'ok';
      } catch (e) {
        return String(e.message);
      }
    });
    expect(verdict, `${src} should decode as an image`).toBe('ok');
    expect(await img.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(20);
  }

  for (const path of ['/assets/logo-on-dark.svg', '/assets/icon.svg']) {
    const res = await page.request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type'], path).toContain('image/svg+xml');
  }
});

test('every machine card offers a price on WhatsApp, naming that machine', async ({ page }) => {
  await page.goto('/products.html');
  const cards = page.locator('.grid > .card');
  const n = await cards.count();
  expect(n, 'one card per range').toBeGreaterThan(3);
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    const name = (await card.locator('h3').innerText()).split('\n')[0].trim();
    const href = await card.locator('.card-price').getAttribute('href');
    // the point of the button is that the branch does not have to ask which
    // machine was meant, so the name has to be in the message itself
    expect(decodeURIComponent(href), name).toContain(name);
    expect(href).toContain('wa.me/');
    // and it belongs in the card
    await expect(card.locator('.card-foot .card-price')).toHaveCount(1);
  }
  // an anchor inside an anchor is invalid and its tap ambiguous, which is why
  // the card is a div with a stretched link rather than one big <a>
  const nested = await page.evaluate(
    () => [...document.querySelectorAll('a a')].map((a) => a.outerHTML.slice(0, 80)),
  );
  expect(nested, 'no link may sit inside another link').toEqual([]);
});

test('each job on the products page lists its ranges, with a true count', async ({ page }) => {
  await page.goto('/products.html');
  const linked = [];
  let total = 0;
  for (const id of ['soil', 'harvest', 'haulage']) {
    const sec = page.locator(`section#${id}`);
    await expect(sec, `#${id} must exist on the products page`).toHaveCount(1);
    const rows = await sec.locator('.job-row').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
    expect(rows.length, `#${id} ranges`).toBeGreaterThan(0);
    linked.push(...rows);
    total += Number((await sec.locator('.eyebrow').first().innerText()).match(/\d+/)[0]);
  }
  expect(new Set(linked).size, 'no range listed under two jobs').toBe(linked.length);
  let models = 0;
  for (const href of linked) {
    await page.goto('/' + href.replace(/^\/+/, ''));
    models += await page.locator('.model').count();
  }
  expect(total, 'models claimed across the jobs').toBe(models);
});

test('every range on the home page is a large photograph that opens its page', async ({ page }) => {
  await page.goto('/index.html');
  const hrefs = await page.locator('.h-range').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(8);
  for (const href of hrefs) expect((await page.request.get('/' + href)).status(), href).toBe(200);
  const small = await page.locator('.h-pic').evaluateAll((els) =>
    els.map((e) => e.getBoundingClientRect().width).filter((w) => w < 300));
  expect(small, 'the photographs are the point of this section').toEqual([]);
  // the shop whose map pin was wrong must not send anyone to the wrong place
  const maps = await page.locator('.h-map').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  for (const m of maps) expect(m).toMatch(/^https:\/\/maps\.app\.goo\.gl\//);
});

test('the video loads nothing from YouTube until it is played', async ({ page }) => {
  const hits = [];
  page.on('request', (r) => {
    if (/youtube|ytimg|googlevideo|google\.com/.test(r.url())) hits.push(r.url());
  });
  await page.goto('/about.html');
  await page.waitForLoadState('networkidle');
  expect(hits, 'a facade that still phones Google is not a facade').toEqual([]);
  await page.locator('.video-play').click();
  const frame = page.locator('.video iframe');
  await expect(frame).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/[\w-]{11}/);
  await expect(page.locator('.video-play')).toHaveCount(0);
});

test('the subsidy page states the documents and does not promise a grant', async ({ page }) => {
  await page.goto('/subsidy.html');
  await expect(page.locator('.doc-list li')).toHaveCount(10);
  await expect(page.locator('.tile')).toHaveCount(4);
  const text = (await page.locator('main').innerText()).toLowerCase();
  // it describes a government scheme; claiming an outcome, or a number of
  // farmers helped, would be a promise the dealership cannot make
  for (const claim of ['guarantee', 'we will get you', 'approved for you', 'farmers helped']) {
    expect(text, `must not claim: ${claim}`).not.toContain(claim);
  }
  expect(text).toContain('block office');
  await expect(page.locator('a[href*="tnagrisnet"]')).toHaveCount(1);
});

test('the footer hours and service area come from the data, not from typing', async ({ page }) => {
  await page.goto('/index.html');
  const foot = await page.locator('.foot-bottom').innerText();
  expect(foot).toContain('Monday to Saturday');
  for (const d of ['Namakkal', 'Tiruchirapalli', 'Karur']) expect(foot, d).toContain(d);
  await page.goto('/branches.html');
  await expect(page.locator('.branch.area')).toHaveCount(1);
});

test('a CSS aspect-ratio on an image is not overridden by its height attribute', async ({ page }) => {
  // Every <img> carries width/height attributes so the browser can reserve its
  // box. Those map to a real CSS height, and aspect-ratio is ignored unless one
  // of the two is auto — so a missing `img{height:auto}` silently turns every
  // ratio in the stylesheet off and each card grows as tall as its photograph.
  // That shipped once. This is the guard.
  for (const path of ['/index.html', '/products.html']) {
    await page.goto(path);
    const bad = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('img')) {
        const cs = getComputedStyle(el);
        if (cs.aspectRatio === 'auto' || !el.getAttribute('height')) continue;
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        const [w, h] = cs.aspectRatio.split('/').map(Number);
        const want = (r.width * h) / w;
        if (Math.abs(r.height - want) > 2) {
          out.push(`${el.className}: ${Math.round(r.height)}px, ratio wants ${Math.round(want)}px`);
        }
      }
      return out;
    });
    expect(bad, `images ignoring their aspect-ratio on ${path}`).toEqual([]);
  }

  // and the visible consequence: one row of cards, all the same height
  await page.goto('/products.html');
  const heights = await page.locator('.card-img').evaluateAll((els) =>
    els.map((e) => Math.round(e.getBoundingClientRect().height)),
  );
  expect(new Set(heights).size, `card image heights: ${heights.join(', ')}`).toBe(1);
});

test('the carousel controls stay on the photograph, clear of the stat pills', async ({ page }) => {
  await page.goto('/index.html');
  for (const w of [360, 412, 768, 1280]) {
    await page.setViewportSize({ width: w, height: 900 });
    const box = await page.evaluate(() => {
      const b = (s) => document.querySelector(s).getBoundingClientRect();
      return { nav: b('.slide-nav'), slides: b('.slides'), plate: b('.plate') };
    });
    // the nav used to be pinned to the bottom of the whole hero, which on a
    // phone put it on top of four stacked stat pills
    expect(box.nav.bottom, `nav must stay on the slide at ${w}px`).toBeLessThanOrEqual(
      box.slides.bottom + 1,
    );
    expect(box.nav.bottom, `nav must clear the stat pills at ${w}px`).toBeLessThanOrEqual(
      box.plate.top + 1,
    );
  }
});

test('the hero figures are counted, not typed', async ({ page }) => {
  await page.goto('/index.html');
  const said = await page.locator('.plate dt').allInnerTexts();
  const ranges = await page.locator('.h-range').count();
  const branches = await page.locator('.h-shops li').count();
  expect(said.find((t) => t.includes('ranges'))).toBe(`${ranges} ranges`);
  expect(said.find((t) => t.includes('branches'))).toBe(`${branches} branches`);
});

test('the fact ticker loops without a seam and claims nothing it cannot back', async ({ page }) => {
  await page.goto('/index.html');
  const t = await page.evaluate(() => {
    const track = document.querySelector('.tick-track');
    const runs = [...document.querySelectorAll('.tick-run')];
    return {
      runs: runs.length,
      trackW: track.getBoundingClientRect().width,
      runW: runs[0].getBoundingClientRect().width,
      hidden: runs.filter((r) => r.getAttribute('aria-hidden') === 'true').length,
      texts: [...runs[0].querySelectorAll('.tick')].map((e) => e.textContent.trim()),
    };
  });
  // the keyframe moves the track by 50%, so one copy must be exactly half of it
  expect(Math.abs(t.trackW / 2 - t.runW), 'a mismatch here shows as a jump each loop').toBeLessThan(1);
  expect(t.runs).toBe(2);
  expect(t.hidden, 'the duplicate must not be read out twice').toBe(1);

  // every line has to be something the shop can stand behind
  const joined = t.texts.join(' | ').toLowerCase();
  for (const bad of ['farmers helped', 'customers served', '100+', 'best ', 'cheapest', 'no.1', 'no. 1']) {
    expect(joined, `unverifiable claim in the ticker: ${bad}`).not.toContain(bad);
  }
  expect(joined).toContain('since 1988');

  // the towns named must be the branch districts, not a wish list
  const line = t.texts.find((x) => x.includes('branches'));
  for (const d of ['Namakkal', 'Tiruchirapalli', 'Karur']) expect(line).toContain(d);
});

test('the ticker runs across the very top, above the sticky header', async ({ page }) => {
  for (const path of ['/index.html', '/products.html', '/subsidy.html']) {
    await page.goto(path);
    const first = await page.evaluate(() => document.body.firstElementChild.className);
    expect(first, `${path}: the strip must be the first thing on the page`).toContain('ticker');

    const top = await page.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect();
      return { ticker: r('.ticker'), head: r('.site-head') };
    });
    expect(top.ticker.top, `${path}: flush with the top`).toBeLessThanOrEqual(1);
    expect(top.head.top, `${path}: header sits under the strip`).toBeGreaterThanOrEqual(
      top.ticker.bottom - 1,
    );

    // and the header still sticks once the strip has scrolled away
    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(120);
    const after = await page.evaluate(() => ({
      head: document.querySelector('.site-head').getBoundingClientRect().top,
      ticker: document.querySelector('.ticker').getBoundingClientRect().bottom,
    }));
    expect(after.head, `${path}: header must stick to the top`).toBeLessThanOrEqual(2);
    expect(after.ticker, `${path}: the strip scrolls away rather than sticking`).toBeLessThan(0);
  }
});

test('the carousel controls are off the photograph but still reachable', async ({ page }) => {
  await page.goto('/index.html');
  const nav = page.locator('.slide-nav');

  // not on the picture, and not in the way of the hero's own buttons
  const hidden = await nav.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { opacity: cs.opacity, pointer: cs.pointerEvents };
  });
  expect(hidden.opacity, 'the control row must not show over the photograph').toBe('0');
  expect(hidden.pointer, 'and must not swallow taps meant for the hero buttons').toBe('none');

  // but an auto-advancing slideshow has to offer a way to stop it, so the
  // controls come back for anyone arriving by keyboard
  await page.locator('#slide-pause').focus();
  await expect
    .poll(async () => (await nav.evaluate((el) => getComputedStyle(el).opacity)) === '1', {
      message: 'the row must appear when it takes focus',
    })
    .toBe(true);
  const shown = await nav.evaluate((el) => getComputedStyle(el).pointerEvents);
  expect(shown).toBe('auto');

  // and pausing still works from there
  await page.locator('#slide-pause').click();
  await expect(page.locator('#slide-pause')).toHaveAttribute('aria-label', /play|resume/i);
});

test('the two rails scroll sideways and the crest is never squeezed', async ({ page }) => {
  await page.goto('/products.html');

  for (const [sel, what] of [
    ['.grid', 'the range rail'],
    ['.brands', 'the distributor rail'],
  ]) {
    const rail = await page.locator(sel).evaluate((el) => ({
      overflowX: getComputedStyle(el).overflowX,
      tabindex: el.getAttribute('tabindex'),
      role: el.getAttribute('role'),
      label: el.getAttribute('aria-label'),
      // the things in the rail, not the rail's own children: the logo rail's
      // scroll container holds one <ul>, and the marks are inside that
      items: el.querySelectorAll('li, .card, .brand, article').length || el.children.length,
    }));
    expect(rail.overflowX, `${what} must scroll sideways`).toBe('auto');
    // a scroll container that only a mouse can reach fails WCAG 2.1.1
    expect(rail.tabindex, `${what} must be reachable from a keyboard`).toBe('0');
    expect(rail.role, `${what} needs a role for that tab stop to make sense`).toBe('region');
    expect(rail.label, `${what} needs a name`).toBeTruthy();
    expect(rail.items, `${what} should hold something`).toBeGreaterThan(2);
  }

  await page.goto('/index.html');
  // the crest sits in a shrinking flex item, so it must opt out of max-width
  // 280 is below any phone, deliberately: the squeeze showed up first at the
  // narrow end, and a rule that only holds at common widths is not a rule
  for (const w of [280, 320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width: w, height: 860 });
    // the header and the footer both draw it, and both sit in flex rows
    const crests = await page.evaluate(() =>
      [...document.querySelectorAll('.mark-logo')].map((el) => {
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, natural: el.naturalWidth / el.naturalHeight };
      }),
    );
    expect(crests.length, 'the crest should be drawn').toBeGreaterThan(0);
    for (const logo of crests) {
      // drawn at its true proportions, not crushed to a sliver
      expect(logo.w / logo.h, `crest distorted at ${w}px`).toBeCloseTo(logo.natural, 1);
      expect(logo.w, `crest collapsed at ${w}px`).toBeGreaterThan(90);
    }
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `page overflows sideways at ${w}px`).toBeLessThanOrEqual(1);
  }
});

test('no badge is ever drawn empty', async ({ page }) => {
  for (const path of ['/index.html', '/products.html', '/about.html']) {
    await page.goto(path);
    // A maker with no standing to claim gets no badge at all. The pill has a
    // border and padding, so an empty one still draws as a little blank
    // lozenge, which looks like a bug and says nothing.
    const blanks = await page.evaluate(() =>
      ['.seal', '.chip', '.job-count', '.card-price', '.pill-link']
        .flatMap((sel) => [...document.querySelectorAll(sel)])
        .filter((el) => !el.textContent.trim() && !el.querySelector('img,svg'))
        .map((el) => `${el.tagName}.${el.className}`),
    );
    expect(blanks, `${path}: a pill with nothing in it`).toEqual([]);
  }
});

test('a range card opens its page wherever you click, except on the price', async ({ page }) => {
  await page.goto('/products.html');
  const card = page.locator('.grid > .card').first();
  await card.scrollIntoViewIfNeeded();

  // the name is the link, and it stretches over the whole card
  const href = await card.locator('h3 a.card-open').getAttribute('href');
  expect(href, 'the card must lead somewhere').toMatch(/^products\/[a-z-]+$/);
  await expect(card.locator('.pill-link'), 'the View details pill is gone').toHaveCount(0);

  const box = await card.boundingBox();
  const hit = async (x, y) =>
    page.evaluate(
      ([px, py]) => {
        const el = document.elementFromPoint(px, py);
        if (!el) return 'nothing';
        if (el.closest('a.card-price')) return 'price';
        if (el.closest('a.card-open')) return 'card';
        return `${el.tagName}.${typeof el.className === 'string' ? el.className : ''}`;
      },
      [x, y],
    );

  // empty space low in the card, and the photograph, both open the range
  expect(await hit(box.x + box.width / 2, box.y + box.height * 0.75)).toBe('card');
  expect(await hit(box.x + box.width / 2, box.y + 40)).toBe('card');

  // but the price button keeps its own tap
  const btn = await card.locator('.card-price').boundingBox();
  expect(await hit(btn.x + btn.width / 2, btn.y + btn.height / 2)).toBe('price');

  // and clicking the card really navigates
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.75);
  await page.waitForURL(/products\/[a-z-]+$/);
});

test('the header stays on one row, crest and all, at every width', async ({ page }) => {
  for (const w of [280, 320, 360, 390, 430, 768, 1024, 1280]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto('/index.html');
    const r = await page.evaluate(() => {
      const row = document.querySelector('.head-row');
      const kids = [...row.children].filter((c) => c.getBoundingClientRect().width > 0);
      // Children on one row share a centre line; a wrapped one does not.
      // Comparing tops instead would flag the nav, which is simply shorter
      // than the crest and centred against it.
      const centres = kids.map((c) => {
        const b = c.getBoundingClientRect();
        return Math.round(b.top + b.height / 2);
      });
      const logo = document.querySelector('.site-head .mark-logo').getBoundingClientRect();
      return {
        spread: Math.max(...centres) - Math.min(...centres),
        logoW: Math.round(logo.width),
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(r.spread, `the header wrapped at ${w}px`).toBeLessThanOrEqual(2);
    expect(r.over, `the page overflows sideways at ${w}px`).toBeLessThanOrEqual(1);
    expect(r.logoW, `the crest collapsed at ${w}px`).toBeGreaterThan(80);
  }
});

test('every page has a sound heading outline', async ({ page }) => {
  for (const path of [
    '/index.html',
    '/about.html',
    '/products.html',
    '/products/blades.html',
    '/branches.html',
    '/subsidy.html',
    '/contact.html',
  ]) {
    await page.goto(path);
    const r = await page.evaluate(() => {
      const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')];
      const skips = [];
      let prev = 0;
      for (const h of hs) {
        const lvl = Number(h.tagName[1]);
        // jumping a level leaves a hole in the outline a screen reader reads
        if (prev && lvl > prev + 1) skips.push(`${h.tagName} after H${prev}: ${h.textContent.trim().slice(0, 30)}`);
        prev = lvl;
      }
      return { skips, h1s: hs.filter((h) => h.tagName === 'H1').length };
    });
    expect(r.skips, `${path}: heading level skipped`).toEqual([]);
    expect(r.h1s, `${path}: exactly one H1`).toBe(1);
  }
});

test('the blades page gives real sizes, grouped by what they fit', async ({ page }) => {
  await page.goto('/products/blades.html');

  // every blade carries a size table, because the size is the whole question
  const models = page.locator('.model');
  const n = await models.count();
  expect(n, 'fourteen blades').toBeGreaterThan(10);

  const tables = await page.evaluate(() =>
    [...document.querySelectorAll('.model')].map((m) => {
      const t = m.querySelector('table');
      return {
        name: m.querySelector('h3')?.textContent.trim(),
        rows: t ? t.querySelectorAll('tbody tr').length : 0,
        head: t ? [...t.querySelectorAll('th')].map((h) => h.textContent.trim()) : [],
        blanks: t
          ? [...t.querySelectorAll('tbody td')].filter((d) => !d.textContent.trim()).length
          : 0,
      };
    }),
  );
  const withSizes = await page.evaluate(() =>
    [...document.querySelectorAll('.model')].map((m) => ({
      name: m.querySelector('h3')?.textContent.trim(),
      body: m.querySelector('.model-info > p')?.textContent.toLowerCase() || '',
    })),
  );
  for (const [i, t] of tables.entries()) {
    if (t.rows === 0) {
      // A maker who publishes no size table is allowed, but the page then has
      // to tell the farmer what to do instead rather than go quiet on it.
      expect(withSizes[i].body, `${t.name}: no sizes and no instruction either`).toMatch(
        /bring|counter|tell us|on request/,
      );
      continue;
    }
    expect(t.blanks, `${t.name}: an empty cell`).toBe(0);
    // hole size and centre distance are what decide whether it bolts on
    expect(t.head.join(' ').toLowerCase(), `${t.name}: missing the fitting figures`).toContain('hole');
    expect(t.head.join(' ').toLowerCase()).toContain('centre');
  }
  expect(tables.filter((t) => t.rows > 0).length, 'the Bull Agro blades all list sizes').toBe(13);

  // grouped by fitment, and the counts are real
  const groups = await page.evaluate(() =>
    [...document.querySelectorAll('.model-group')].map((g) => ({
      head: g.querySelector('.group-head')?.firstChild.textContent.trim(),
      said: Number(/\d+/.exec(g.querySelector('.group-head span')?.textContent || '0')[0]),
      actual: g.querySelectorAll('.model').length,
    })),
  );
  expect(groups.length, 'blades fit three different machines').toBeGreaterThan(1);
  for (const g of groups) {
    expect(g.said, `${g.head}: counted wrong`).toBe(g.actual);
  }
  expect(groups.reduce((n, g) => n + g.actual, 0), 'every blade is in a group').toBe(n);

  // and nothing is claimed that the maker did not publish
  const text = (await page.locator('main, body').first().innerText()).toLowerCase();
  for (const claim of ['guaranteed', 'best blade', 'lowest price', 'unbreakable', 'lifetime']) {
    expect(text, `unbacked claim: ${claim}`).not.toContain(claim);
  }
});

test('every machine on every range page carries real specifications', async ({ page }) => {
  const slugs = [
    'blades', 'power-tiller', 'round-baler', 'rotavator',
    'cultivator', 'tipper', 'water-tanker', 'mulcher',
  ];
  let checked = 0;
  for (const slug of slugs) {
    await page.goto(`/products/${slug}.html`);
    const models = await page.evaluate(() =>
      [...document.querySelectorAll('.model')].map((m) => ({
        name: m.querySelector('h3')?.textContent.trim(),
        pairs: [...m.querySelectorAll('.spec-pills div')].map((d) => [
          d.querySelector('dt')?.textContent.trim(),
          d.querySelector('dd')?.textContent.trim(),
        ]),
        onRequest: !!m.querySelector('.on-request'),
        body: m.querySelector('.model-info > p')?.textContent.trim() || '',
      })),
    );
    expect(models.length, `${slug}: no machines listed`).toBeGreaterThan(0);
    for (const m of models) {
      checked++;
      // No escape hatch. The renderer swaps an empty spec list for an "on
      // request" line, so skipping those would let any model go blank and
      // still pass — which is exactly how this test first fooled me. Every
      // machine on the site has published specs, so none may fall back.
      expect(m.onRequest, `${slug} / ${m.name}: fell back to "specs on request"`).toBe(false);
      expect(m.pairs.length, `${slug} / ${m.name}: fewer than three specs`).toBeGreaterThanOrEqual(3);
      for (const [k, v] of m.pairs) {
        expect(k, `${slug} / ${m.name}: a spec with no label`).toBeTruthy();
        expect(v, `${slug} / ${m.name}: "${k}" has no value`).toBeTruthy();
        expect(v, `${slug} / ${m.name}: "${k}" is a placeholder`).not.toMatch(/^(tbd|n\/a|-|—|\?)$/i);
      }
      // a description, not just a name
      expect(m.body.length, `${slug} / ${m.name}: no description`).toBeGreaterThan(40);
    }
  }
  expect(checked, 'every machine on the site was checked').toBe(28);
});

test('every branch carries a postcode, in the page and in the schema', async ({ page }) => {
  await page.goto('/branches.html');
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.branch')].map((b) => ({
      name: b.querySelector('h3')?.textContent.trim(),
      text: b.innerText,
    }));
    const schema = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .flatMap((s) => {
        const d = JSON.parse(s.textContent);
        return (d.subOrganization || d['@graph'] || [d]).flat();
      })
      .filter((o) => o && o.address)
      .map((o) => ({ name: o.name, pc: o.address.postalCode }));
    return { cards, schema };
  });
  for (const c of r.cards) {
    // a shop without a postcode is harder to find, and weaker in local search
    if (/district|service area|namakkal, tiruchirapalli/i.test(c.name || '')) continue;
    expect(c.text, `${c.name}: no postcode on the card`).toMatch(/\b\d{3}\s?\d{3}\b/);
  }
  expect(r.schema.length, 'branches in the structured data').toBeGreaterThan(0);
  for (const s of r.schema) {
    expect(s.pc, `${s.name}: no postalCode in the schema`).toMatch(/^\d{6}$/);
  }
});

test('machine photos are big enough for a high-resolution phone', async ({ page }) => {
  await page.goto('/products/power-tiller.html');
  const imgs = await page.evaluate(() =>
    [...document.querySelectorAll('.model img')].map((i) => ({
      file: i.getAttribute('src').split('/').pop(),
      w: Number(i.getAttribute('width')),
      // the widest thing srcset offers, which is what a 3x phone would take
      widest: Math.max(
        Number(i.getAttribute('width')),
        ...(i.getAttribute('srcset') || '')
          .split(',')
          .map((s) => Number((/(\d+)w/.exec(s) || [])[1]) || 0),
      ),
    })),
  );
  expect(imgs.length).toBeGreaterThan(0);
  const soft = imgs.filter((i) => i.widest < 900);
  // These two are the shop's own low-resolution copies and have no better
  // source: VST's web photo of the 165 has their hotspot markers burned in,
  // and the Kisan is off VST's current line-up. Named here so the list can
  // only shrink — a new soft photo fails.
  expect(soft.map((i) => i.file).sort()).toEqual(['power-tiller.webp', 'tiller-kisan.webp']);
});

test('every page is findable: title, description and valid structured data', async ({ page }) => {
  const pages = [
    '/index.html', '/products.html', '/about.html', '/branches.html',
    '/contact.html', '/subsidy.html',
    '/products/power-tiller.html', '/products/blades.html', '/products/rotavator.html',
  ];
  for (const path of pages) {
    await page.goto(path);
    const r = await page.evaluate(() => ({
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content || '',
      canonical: document.querySelector('link[rel=canonical]')?.href || '',
      og: !!document.querySelector('meta[property="og:image"]'),
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
    }));
    // a title Google truncates is a title the searcher never finishes reading
    expect(r.title.length, `${path}: title length`).toBeGreaterThan(20);
    expect(r.title.length, `${path}: title too long for a result`).toBeLessThanOrEqual(65);
    expect(r.desc.length, `${path}: description length`).toBeGreaterThan(70);
    expect(r.desc.length, `${path}: description too long`).toBeLessThanOrEqual(160);
    expect(r.canonical, `${path}: no canonical`).toBeTruthy();
    expect(r.og, `${path}: no share image`).toBe(true);
    expect(r.ld.length, `${path}: no structured data`).toBeGreaterThan(0);
    for (const block of r.ld) {
      expect(() => JSON.parse(block), `${path}: structured data does not parse`).not.toThrow();
    }
    // the trail a result page prints under the title
    if (path !== '/index.html') {
      const types = r.ld.map((b) => JSON.parse(b)['@type']);
      expect(types, `${path}: no breadcrumb`).toContain('BreadcrumbList');
    }
  }
});

test('the questions are answered in the markup and in the schema', async ({ page }) => {
  await page.goto('/index.html');
  const r = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.faq-item')].map((d) => ({
      q: d.querySelector('summary h3')?.textContent.trim() || '',
      a: d.querySelector('p')?.textContent.trim() || '',
    }));
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent))
      .find((d) => d['@type'] === 'FAQPage');
    return { items, ld };
  });
  expect(r.items.length, 'questions on the page').toBeGreaterThanOrEqual(6);
  expect(r.ld, 'no FAQPage schema').toBeTruthy();
  expect(r.ld.mainEntity.length, 'schema covers every question').toBe(r.items.length);
  for (const [i, it] of r.items.entries()) {
    expect(it.q.endsWith('?'), `"${it.q}" is not a question`).toBe(true);
    // an answer an assistant can lift whole, not a teaser
    expect(it.a.length, `"${it.q}": answer too thin`).toBeGreaterThan(60);
    expect(r.ld.mainEntity[i].name, 'schema question matches the page').toBe(it.q);
    expect(r.ld.mainEntity[i].acceptedAnswer.text, 'schema answer matches the page').toBe(it.a);
  }
  // the answers are read whether or not the reader opens them
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll('.faq-item p')].filter((p) => !p.textContent.trim()).length);
  expect(hidden, 'an answer with no text in the markup').toBe(0);
});

test('every guide is a real page, with Article markup and a stated source', async ({ page }) => {
  await page.goto('/guides.html');
  const slugs = await page.evaluate(() =>
    [...document.querySelectorAll('.guide-card h3 a')].map((a) => a.getAttribute('href')));
  expect(slugs.length, 'guides listed on the index').toBeGreaterThanOrEqual(5);

  for (const href of slugs) {
    await page.goto('/' + href.replace(/^\/+/, ''));
    const r = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      sections: [...document.querySelectorAll('.guide-section')].map((s) => ({
        h: s.querySelector('h2')?.textContent.trim() || '',
        words: (s.textContent.match(/\S+/g) || []).length,
      })),
      source: document.querySelector('.guide-source')?.textContent.trim() || '',
      related: document.querySelectorAll('.guide-related .pill-link').length,
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')]
        .map((s) => JSON.parse(s.textContent)),
    }));
    expect(r.h1, `${href}: not exactly one H1`).toBe(1);
    expect(r.sections.length, `${href}: too few sections`).toBeGreaterThanOrEqual(4);
    for (const s of r.sections) {
      expect(s.h.length, `${href}: a section with no heading`).toBeGreaterThan(5);
      // a "guide" of three sentences is a stub, and reads like one
      expect(s.words, `${href}: section "${s.h}" is too thin`).toBeGreaterThan(35);
    }
    // the line that says what the guide was built from is the reason to trust it
    expect(r.source.length, `${href}: no stated source`).toBeGreaterThan(25);
    expect(r.related, `${href}: links to no range`).toBeGreaterThan(0);

    const types = r.ld.map((d) => d['@type']);
    expect(types, `${href}: no Article markup`).toContain('Article');
    expect(types, `${href}: no breadcrumb`).toContain('BreadcrumbList');
    const art = r.ld.find((d) => d['@type'] === 'Article');
    expect(art.headline, `${href}: Article has no headline`).toBeTruthy();
    expect(art.mainEntityOfPage, `${href}: Article has no canonical URL`).toContain(href.replace(/^\/+/, ''));
  }
});

test('the guides quote only figures the product pages also carry', async ({ page }) => {
  // A guide inventing a spec is the one failure that would cost a customer
  // money, so the headline figures are checked against the range pages.
  await page.goto('/products/power-tiller.html');
  const onProduct = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
  await page.goto('/guides/choosing-a-power-tiller.html');
  const table = await page.evaluate(() =>
    [...document.querySelectorAll('table tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  expect(table.length, 'the comparison table lost its rows').toBe(4);
  for (const [name, hp, cc, width, tynes] of table) {
    for (const [label, v] of [['engine', hp], ['displacement', cc], ['width', width], ['tynes', tynes]]) {
      expect(onProduct, `${name}: ${label} "${v}" is not on the power tiller page`).toContain(v);
    }
  }
  await page.goto('/guides/matching-rotavator-blades.html');
  const text = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
  await page.goto('/products/blades.html');
  const blades = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
  for (const size of ['9, 10.5, 11.5, 12.5 and 14.5', '44, 46.5, 56.5 and 70']) {
    expect(text, `the blade guide no longer states ${size}`).toContain(size);
  }
  // every hole size the guide lists must appear in a real blade table
  for (const hole of ['9 mm', '10.5 mm', '11.5 mm', '12.5 mm', '14.5 mm']) {
    expect(blades, `the guide offers ${hole} but no blade table has it`).toContain(hole);
  }
});

/* The header crest and name. Three heights were written for narrow phones and
   none of them applied: all three sat earlier in the stylesheet than the
   max-width:860 rule, so on a 320px screen the name was quietly clipped by
   .mark{overflow:hidden}. This checks the outcome rather than the rule — the
   whole wordmark has to fit inside its box at every width a phone comes in. */
for (const lang of ['/', '/ta/']) test(`the shop name fits beside the controls at every phone width on ${lang}`, async ({ page }) => {
  for (const width of [320, 360, 375, 390, 414, 430, 480, 531, 560, 760]) {
    await page.setViewportSize({ width, height: 780 });
    await page.goto(lang);
    const fit = await page.evaluate(() => {
      const logo = document.querySelector('.mark-logo');
      const mark = document.querySelector('.mark');
      const row = document.querySelector('.head-row');
      return {
        logoW: logo.getBoundingClientRect().width,
        markW: mark.getBoundingClientRect().width,
        height: logo.getBoundingClientRect().height,
        rowOverflow: row.scrollWidth - Math.ceil(row.getBoundingClientRect().width),
      };
    });
    expect(fit.logoW, `${width}px: the name is clipped`).toBeLessThanOrEqual(fit.markW + 1);
    expect(fit.rowOverflow, `${width}px: the header row overflows`).toBeLessThanOrEqual(1);
    // and it must still be worth reading: the old sizes were 27 and 32px
    expect(fit.height, `${width}px: the crest is too small to read`).toBeGreaterThanOrEqual(36);
  }
});

/* The ticker froze on phones. The cause was the hover-pause rule: a touch
   leaves :hover set on the strip, so the marquee paused on the first tap or
   scroll and never started again. The pause is now scoped to a real pointer.
   This checks that the rule is not in force where the pointer is coarse. */
test('the fact ticker keeps moving on a touch screen', async ({ page }) => {
  await page.goto('/');
  const state = await page.evaluate(() => {
    const track = document.querySelector('.tick-track');
    const anim = track.getAnimations()[0];
    if (!anim) return { ran: false };
    anim.currentTime = 0;
    const at0 = getComputedStyle(track).transform;
    anim.currentTime = 12000;
    const at12 = getComputedStyle(track).transform;
    const pause = [...document.styleSheets]
      .flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } })
      .filter((r) => r.cssText && r.cssText.includes('animation-play-state'))
      .map((r) => (r.media ? r.media.mediaText : 'always'));
    return { ran: true, at0, at12, pause };
  });
  expect(state.ran, 'the ticker has no animation at all').toBe(true);
  expect(state.at12, 'the ticker does not travel').not.toBe(state.at0);
  // every pause rule must be gated behind a fine pointer, never unconditional
  for (const media of state.pause) {
    expect(media, 'a hover pause applies on touch screens too').toContain('pointer: fine');
  }
});

/* Site search. Three things can go wrong with an index built from data: it can
   point at a page that does not exist, it can point at an anchor that does not
   exist (so the link lands at the top and the visitor never finds the machine
   they clicked), or it can be shown to someone whose browser cannot run it. */
test('every search result points at something that is really there', async ({ page, request }) => {
  // fetched, not navigated to: a browser offers a .json file as a download
  const indexRes = await request.get('/search.json');
  expect(indexRes.status(), 'the search index is not being served').toBe(200);
  const records = await indexRes.json();
  expect(records.length, 'the index is suspiciously small').toBeGreaterThanOrEqual(50);

  const kinds = new Set(records.map((r) => r.k));
  for (const kind of ['Machine', 'Range', 'Guide', 'Question', 'Branch', 'Page']) {
    expect(kinds.has(kind), `nothing in the index is a ${kind}`).toBe(true);
  }

  // group by page so each page is fetched once, however many records it holds
  const byPage = new Map();
  for (const r of records) {
    expect(r.t, 'a record has no title').toBeTruthy();
    expect(r.u, `${r.t}: no url`).toBeTruthy();
    const [path, anchor] = r.u.split('#');
    if (!byPage.has(path)) byPage.set(path, []);
    if (anchor) byPage.get(path).push({ anchor, title: r.t });
  }

  for (const [path, anchors] of byPage) {
    const res = await page.goto('/' + path);
    expect(res.status(), `${path} is linked from search but does not exist`).toBe(200);
    for (const { anchor, title } of anchors) {
      // getElementById, not a CSS selector: these ids come from machine names
      // and CSS.escape does not exist in the test runner
      const count = await page.evaluate((id) => (document.getElementById(id) ? 1 : 0), anchor);
      expect(count, `${path}#${anchor} (${title}) has no such anchor on the page`).toBe(1);
    }
  }
});

test('search is hidden until the script that runs it has loaded', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  // both ship hidden; with no JavaScript they stay that way
  await expect(page.locator('#search-open')).toBeHidden();
  await expect(page.locator('#search-wrap')).toBeHidden();
  await context.close();
});

test('search finds a machine by its name, its size and its maker', async ({ page }) => {
  // started from a page one level down, so a wrong base would break every link
  await page.goto('/products/blades.html');
  // the chip left the head bar, so "/" is how search opens on a desktop
  await page.keyboard.press('/');
  await expect(page.locator('#search-input')).toBeFocused();

  const ask = async (query) => {
    await page.locator('#search-input').fill(query);
    await expect
      .poll(() => page.locator('#search-results li').count(), { timeout: 5000 })
      .toBeGreaterThan(0);
    return page.locator('#search-results li a').evaluateAll((rows) =>
      rows.map((a) => ({
        title: a.querySelector('b').textContent,
        href: a.getAttribute('href'),
      })),
    );
  };

  // a model number
  let hits = await ask('165');
  expect(hits[0].title, 'the 165 is not the first answer for "165"').toContain('165');
  expect(hits[0].href).toContain('products/power-tiller#');

  // a fitment size, which only the variant tables carry
  hits = await ask('14.5');
  expect(hits.length, 'no blade found for a hole size we stock').toBeGreaterThan(2);
  for (const h of hits) expect(h.href).toContain('products/blades#');

  // a maker's name
  hits = await ask('gomadhi');
  expect(hits.length, 'the maker we are a partner for finds nothing').toBeGreaterThan(0);

  // a town
  hits = await ask('thuraiyur');
  expect(hits.some((h) => h.href.includes('branches')), 'a branch town finds no branch').toBe(true);

  // and something we do not sell is answered honestly, not with a wrong guess
  await page.locator('#search-input').fill('helicopter');
  await expect.poll(() => page.locator('#search-results li').count()).toBe(0);
  await expect(page.locator('#search-hint')).toContainText('Nothing matches');

  // Escape closes it and gives focus back to the button that opened it
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-wrap')).toBeHidden();
});

test('search can be driven from the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('/');
  await page.locator('#search-input').fill('rotavator');
  await expect.poll(() => page.locator('#search-results li').count()).toBeGreaterThan(0);

  await page.keyboard.press('ArrowDown');
  const first = page.locator('#search-results li').first();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#search-input')).toHaveAttribute('aria-activedescendant', await first.getAttribute('id'));

  const href = await first.locator('a').getAttribute('href');
  await page.keyboard.press('Enter');
  await page.waitForURL(new RegExp(href.split('#')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

/* Search leaves the header bar on a phone, because a third control there
   clipped the shop's name. That only works if it is still reachable from the
   drawer, so this walks the route a phone visitor actually takes. */
test('search is reachable on a phone, through the menu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('.head-row .search-open')).toBeHidden();

  await page.locator('#burger').click();
  const entry = page.locator('.drawer-search');
  await expect(entry, 'no way into search from a phone').toBeVisible();

  await entry.click();
  await expect(page.locator('#search-wrap')).toBeVisible();
  await page.locator('#search-input').fill('baler');
  await expect.poll(() => page.locator('#search-results li').count()).toBeGreaterThan(0);

  // the panel has to fit the phone it opened on
  const panel = await page.locator('.search-panel').boundingBox();
  expect(panel.width, 'the search panel is wider than the phone').toBeLessThanOrEqual(375);
  expect(panel.x, 'the search panel hangs off the left edge').toBeGreaterThanOrEqual(0);
});

/* The brochure is four A4 sheets. Its footers number them "Page n of 4", so a
   sheet that grows past 297mm does not just look wrong — it splits across two
   printed pages and every footer after it states a page number that is a lie.
   That is exactly what eight ranges in one column did. */
test('the brochure is four sheets and none of them overflows its page', async ({ page }) => {
  await page.goto('/brochure.html');
  await page.emulateMedia({ media: 'print' });
  // a sheet with an undecoded photo measures short, so wait for all of them
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => (i.complete ? null : i.decode().catch(() => null)))),
  );

  const sheets = page.locator('.sheet');
  await expect(sheets, 'the brochure footers all say "of 4"').toHaveCount(4);

  // 297mm at the 96dpi CSS reference, which is what a print layout is measured in
  const A4 = (297 / 25.4) * 96;
  const heights = await sheets.evaluateAll((els) =>
    els.map((el) => ({ h: el.getBoundingClientRect().height, label: el.getAttribute('aria-label') })),
  );
  for (const { h, label } of heights) {
    expect(h, `${label} is ${Math.round(h)}px against an A4 page of ${Math.round(A4)}px`)
      .toBeLessThanOrEqual(A4 + 1);
  }

  // Overflow is the end state; the defect shows earlier, when content reaches
  // down into the footer rule. Check the real gap, not just the box height.
  const clearances = await sheets.evaluateAll((els) =>
    els.map((el) => {
      const foot = el.querySelector('.foot').getBoundingClientRect().top;
      const last = [...el.children]
        .filter((c) => !c.classList.contains('foot'))
        .map((c) => c.getBoundingClientRect().bottom);
      return { gap: Math.round(foot - Math.max(...last)), label: el.getAttribute('aria-label') };
    }),
  );
  for (const { gap, label } of clearances) {
    expect(gap, `${label}: content runs to within ${gap}px of the footer rule`)
      .toBeGreaterThanOrEqual(8);
  }

  // the footers must agree with how many sheets there really are
  for (let i = 0; i < 4; i += 1) {
    await expect(sheets.nth(i).locator('.foot')).toContainText(`Page ${i + 1} of 4`);
  }

  // and the sheet must carry the facts it exists to carry
  await expect(page.locator('.ranges .range')).toHaveCount(8);
  await expect(page.locator('.branches li')).toHaveCount(5);
  const bladeRows = await page.locator('.chart tbody tr').count();
  expect(bladeRows, 'the blade chart lost rows').toBeGreaterThanOrEqual(28);

  // nothing in it may contradict the site: every phone number it prints has to
  // be one the site publishes
  const printed = await page.locator('.sheet').allInnerTexts();
  const numbers = [...new Set(printed.join(' ').match(/\+91[\d ]{10,}/g) ?? [])];
  expect(numbers.length, 'the brochure prints no phone number at all').toBeGreaterThan(0);
  const onSite = await (await page.request.get('/contact.html')).text();
  for (const n of numbers) {
    expect(onSite.includes(n.trim()), `${n.trim()} is in the brochure but not on the site`).toBe(true);
  }
});

test('the brochure offers a PDF that is really a PDF', async ({ request }) => {
  const res = await request.get('/assets/ponnar-sankar-brochure.pdf');
  expect(res.status(), 'the download the brochure page offers is missing').toBe(200);
  const body = await res.body();
  expect(body.subarray(0, 5).toString(), 'that file is not a PDF').toBe('%PDF-');
  // four A4 sheets of photographs; a few hundred KB is right, 10MB is not
  expect(body.length).toBeGreaterThan(50 * 1024);
  expect(body.length, 'the brochure PDF is too heavy to email').toBeLessThan(6 * 1024 * 1024);
});

/* The head bar is the crest, the name, Menu, the language chip and Enquire.
   Search moved into the menu and Advice moved under Subsidy, so neither may
   creep back into the bar — which is the thing that clipped the shop's name
   before. The language chip is the one addition since: it was asked for, and
   it is the reason the controls tighten below 430px and the chip itself drops
   out below 380px, both of which the width test above holds to. */
test('the head bar carries only the crest, Menu, the language chip and Enquire', async ({ page }) => {
  await page.goto('/');
  // .head-tools is the controls, as against the crest and the nav links
  const labels = await page
    .locator('.head-tools button, .head-tools a')
    .evaluateAll((els) => els.map((e) => e.textContent.trim()).filter(Boolean));
  expect(labels.sort()).toEqual(['Enquire', 'Menu', 'தமிழ்']);
  await expect(page.locator('.head-row .search-open')).toHaveCount(0);

  // the nav links in the bar are the ones data.mjs lists for it, no more
  const barLinks = await page.locator('.head-row .nav > a, .head-row .nav .nav-top').allInnerTexts();
  // innerText comes back as the stylesheet draws it, in capitals
  expect(barLinks.map((t) => t.trim().toLowerCase())).toEqual([
    'home', 'about', 'products', 'subsidy', 'contact',
  ]);

  // Search still exists. On a desktop the drawer is not the route — the
  // keyboard is — so check the shortcut opens the panel the bar no longer
  // offers. The phone's drawer route has a test of its own.
  await expect(page.locator('.drawer-search'), 'the menu lost its search entry')
    .toHaveCount(1);
  await page.keyboard.press('/');
  await expect(page.locator('#search-wrap')).toBeVisible();
  await expect(page.locator('#search-input')).toBeFocused();
  await page.keyboard.press('Escape');

  // and Advice is no longer a destination of its own in the bar or the menu
  const nav = await page.locator('.drawer a, .head-row a').allInnerTexts();
  expect(nav.join(' ')).not.toContain('Advice');
});

test('the advice guides live on the subsidy page now', async ({ page }) => {
  await page.goto('/subsidy.html');
  const cards = page.locator('#advice .guide-card');
  await expect(cards, 'the guides did not come across to the subsidy page').toHaveCount(5);

  // they belong below the part that says the department decides, not above it
  const order = await page.evaluate(() => {
    const dept = [...document.querySelectorAll('h2')].find((h) =>
      /department decides/i.test(h.textContent),
    );
    const advice = document.getElementById('advice');
    return dept && advice ? dept.compareDocumentPosition(advice) & Node.DOCUMENT_POSITION_FOLLOWING : 0;
  });
  expect(order, 'the guides sit above the caveat they are meant to follow').toBeTruthy();

  // every card still goes somewhere real
  for (const href of await cards.locator('a').evaluateAll((a) => a.map((x) => x.getAttribute('href')))) {
    expect((await page.request.get('/' + href)).status(), `${href} is dead`).toBe(200);
  }
});

test('the makers are named once, and not on a logo strip', async ({ page }) => {
  await page.goto('/');
  // Two rows of marks have now been taken off this page: the four full-width
  // distributor cards, and the logo strip that replaced them. Neither may
  // come back by accident, so both are checked here.
  await expect(page.locator('.dists')).toHaveCount(0);
  await expect(page.locator('.strip, .strip-items'), 'the logo strip is back').toHaveCount(0);

  // The makers are still named, on their own blocks further down the page,
  // and that is the one place the standing is stated.
  await expect(page.locator('.h-maker')).toHaveCount(4);
  await expect(page.locator('.h-maker .seal').filter({ hasText: 'Authorised dealer' }))
    .toHaveCount(1);
});

/* The reviews. With one review the page ships no controls at all, so this
   test asserts the shape that matches however many there really are — it has
   to keep passing on the day real ones are added. */
test('the customer reviews show the machine they are about', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.voice');
  const count = await cards.count();
  expect(count, 'the reviews disappeared from the page').toBeGreaterThan(0);

  // exactly one is on screen, whatever the count
  await expect(page.locator('.voice:not([hidden])')).toHaveCount(1);

  // The picture beside a review has to really be a picture of the range the
  // label claims. Comparing the tag to the alt proves nothing — both render
  // from the same object, so they agree even when that object is wrong — so
  // this goes outside the component: the products index names each range and
  // links its page, and that page shows the range's own photograph.
  //
  // What this canNOT check is whether the range is the one the review is
  // about: the page carries no independent record of that, and matching prose
  // to a slug would be guesswork. check.mjs covers the realistic failure
  // there — a machine slug that names no product.
  const shown = page.locator('.voice:not([hidden])');
  await expect(shown.locator('blockquote')).not.toBeEmpty();
  const tag = (await shown.locator('.voice-tag').textContent()).trim();
  const file = (await shown.locator('img').getAttribute('src')).split('/').pop();
  // 'cultivator-480.webp' and 'cultivator.webp' are the same photograph
  const stem = file.replace(/-(?:480|720|960|1440)\.webp$/, '').replace(/\.[a-z]+$/, '');

  await page.goto('/products.html');
  const href = await page
    .locator('.card h3 a, .product-card h3 a, a')
    .evaluateAll(
      (as, name) =>
        as.find((a) => a.textContent.trim().toLowerCase() === name.toLowerCase())?.getAttribute('href'),
      tag,
    );
  expect(href, `the reviews name a range the products index does not list: ${tag}`).toBeTruthy();

  await page.goto('/' + href);
  const onRangePage = await page
    .locator('img')
    .evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src') + ' ' + (i.getAttribute('srcset') ?? '')));
  expect(
    onRangePage.some((src) => src.includes(stem)),
    `the review shows ${file}, which is not a picture the ${tag} page uses`,
  ).toBe(true);

  await page.goto('/');

  if (count > 1) {
    // the controls exist only when they would do something
    await expect(page.locator('#voice-next')).toBeVisible();
    await expect(page.locator('.voice-dot')).toHaveCount(count);
    const first = await shown.locator('blockquote').innerText();
    await page.locator('#voice-next').click();
    await expect(page.locator('.voice:not([hidden]) blockquote')).not.toHaveText(first);
    await expect(page.locator('#voice-status')).toContainText('Review 2 of');
  } else {
    await expect(page.locator('#voice-next'), 'a carousel of one has nothing to step through')
      .toHaveCount(0);
  }
});

/* The comparison table restates figures that are already on the page, which
   is exactly how a comparison table goes wrong: it drifts from the cards it
   summarises, or it sorts a row into "the same across the range" when the
   values are not the same. Both are checked against the page itself. */
for (const slug of ['power-tiller', 'cultivator', 'tipper']) {
  test(`the ${slug} comparison agrees with the cards above it`, async ({ page }) => {
    await page.goto(`/products/${slug}.html`);
    const table = page.locator('.cmp');
    await expect(table, 'this range lost its comparison').toHaveCount(1);

    // what the cards themselves say: model name -> spec -> value
    const fromCards = await page.locator('.model').evaluateAll((cards) =>
      Object.fromEntries(
        cards.map((c) => [
          c.querySelector('h3').textContent.trim(),
          Object.fromEntries(
            [...c.querySelectorAll('.spec-pills > div')].map((d) => [
              d.querySelector('dt').textContent.trim(),
              d.querySelector('dd').textContent.trim(),
            ]),
          ),
        ]),
      ),
    );

    const read = await table.evaluate((t) => {
      const cols = [...t.querySelectorAll('thead th')].slice(1).map((th) => th.textContent.trim());
      const out = [];
      let heading = null;
      for (const tr of t.querySelectorAll('tbody tr')) {
        if (tr.classList.contains('cmp-split')) {
          heading = tr.textContent.trim();
          continue;
        }
        out.push({
          heading,
          key: tr.querySelector('th').textContent.trim(),
          cells: [...tr.querySelectorAll('td')].map((td) => ({
            text: td.textContent.trim(),
            missing: td.classList.contains('cmp-none'),
          })),
        });
      }
      return { cols, rows: out, anchors: [...t.querySelectorAll('thead th a')].map((a) => a.getAttribute('href')) };
    });

    expect(read.cols.length, 'the table lost a machine').toBe(Object.keys(fromCards).length);
    for (const col of read.cols) expect(fromCards[col], `${col} is in the table but has no card`).toBeTruthy();

    for (const row of read.rows) {
      expect(row.cells.length).toBe(read.cols.length);
      row.cells.forEach((cell, i) => {
        const onCard = fromCards[read.cols[i]][row.key];
        if (cell.missing) {
          expect(onCard, `${read.cols[i]} says "${row.key}" on its card, but the table calls it not listed`)
            .toBeUndefined();
        } else {
          expect(cell.text, `${read.cols[i]} / ${row.key} disagrees with its own card`).toBe(onCard);
        }
      });
    }

    // a row under "the same" must really be the same on every machine
    for (const row of read.rows.filter((r) => /same across/i.test(r.heading ?? ''))) {
      const values = row.cells.map((c) => c.text);
      expect(new Set(values).size, `"${row.key}" is filed as shared but reads ${values.join(' / ')}`).toBe(1);
      expect(row.cells.some((c) => c.missing), `"${row.key}" is filed as shared but is missing somewhere`)
        .toBe(false);
    }
    // and the differing rows come first, where a buyer looks
    const headings = [...new Set(read.rows.map((r) => r.heading))];
    expect(headings[0]).toMatch(/differ/i);

    // every column header jumps to that machine's own card
    for (const href of read.anchors) {
      expect(await page.locator(href).count(), `${href} points at nothing`).toBe(1);
    }
  });
}

test('only the ranges worth comparing get a comparison', async ({ page, request }) => {
  const index = JSON.parse(await (await request.get('/search.json')).text());
  const ranges = [...new Set(index.filter((r) => r.k === 'Range').map((r) => r.u))];
  expect(ranges.length).toBeGreaterThanOrEqual(8);

  for (const url of ranges) {
    await page.goto('/' + url);
    const models = await page.locator('.model').count();
    const tables = await page.locator('.cmp').count();
    if (models >= 2 && models <= 6) {
      expect(tables, `${url} has ${models} models and should be comparable`).toBe(1);
    } else {
      // one machine has nothing to compare; fourteen blades is not a table
      // anyone can read, and each blade carries its own size chart already
      expect(tables, `${url} has ${models} models and should not have a comparison`).toBe(0);
    }
  }
});

/* The enquiry form asks two different sets of questions. The failure that
   matters is a field from the wrong half reaching the message — a repair
   request arriving as "Machine: Spares or service" with the fault buried in
   a box labelled "Acreage, crop", which is what it used to do. */
test('a repair request asks about the machine, not about acreage', async ({ page }) => {
  await page.goto('/contact.html');

  const shown = () =>
    page
      .locator('#enquiry .field')
      .evaluateAll((fs) =>
        fs.filter((f) => f.offsetParent).map((f) => f.querySelector('label').textContent.trim()),
      );

  // it opens on buying, which is what most visitors are here for
  await expect(page.locator('#mode-buy')).toBeChecked();
  expect((await shown()).join(' | ')).toContain('Machine you are interested in');
  expect((await shown()).join(' | ')).not.toContain('What is it doing');

  await page.locator('label[for=mode-fix]').click();
  const fix = await shown();
  expect(fix.join(' | ')).toContain('Which machine do you have?');
  expect(fix.join(' | ')).toContain('What is it doing?');
  expect(fix.join(' | '), 'the buying questions followed it across').not.toContain('Acreage');
  expect(fix.join(' | '), 'the buying machine list followed it across').not.toContain(
    'interested in',
  );

  // and the message it writes says which it is, and carries the fault
  await page.fill('#f-name', 'Murugan');
  await page.fill('#f-phone', '9876543210');
  await page.fill('#f-own', 'VST Shakti 130 DI');
  await page.fill('#f-fault', 'Will not start since the rain');
  await page.selectOption('#f-bring', { index: 1 });
  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.click('#enquiry button[type="submit"]');

  const note = page.locator('#form-note');
  await expect(note).toContainText('Repair or spares');
  await expect(note).toContainText('Machine: VST Shakti 130 DI');
  await expect(note).toContainText('Fault: Will not start since the rain');
  await expect(note).toContainText('Can bring it in: Not easily');
  await expect(note, 'the buying fields leaked into a repair message').not.toContainText('Details:');

  // back to buying, and the repair fields must not leak the other way
  await page.locator('label[for=mode-buy]').click();
  await page.fill('#f-msg', 'Four acres of paddy');
  await page.click('#enquiry button[type="submit"]');
  await expect(note).toContainText('Enquiry for Ponnar Sankar Tractor Spares');
  await expect(note).toContainText('Details: Four acres of paddy');
  await expect(note, 'the repair fields leaked into a buying message').not.toContainText('Fault:');
});

test('the form says repairs happen at the branch, and promises no visit', async ({ page }) => {
  await page.goto('/contact.html');
  await page.locator('label[for=mode-fix]').click();
  const text = await page.locator('#enquiry').innerText();

  // Repairs are branch-only. Saying so beats letting someone describe a fault,
  // press send, and find out afterwards.
  expect(text, 'the form no longer says where repairs happen').toMatch(
    /repairs are carried out at the branch/i,
  );

  // and it must not drift into offering something that is not offered
  for (const promise of [/we will come/i, /site visit/i, /doorstep/i, /on-site repair/i, /free pickup/i, /we come to you/i]) {
    expect(text, `the form promises ${promise}`).not.toMatch(promise);
  }
});

/* A preload jumps the queue ahead of the stylesheet, which is the only thing
   holding up first paint. On a slow connection that is a straight trade of
   milliseconds-to-anything against milliseconds-to-the-right-typeface, and it
   was measured: the body font's 28KB cost about 700ms of first paint for no
   gain. One face is preloaded, and it is the small display one. Changing that
   means measuring again with perf.mjs, which is why this test says so. */
test('the head preloads one font, and it is the display face', async ({ page }) => {
  await page.goto('/');
  const preloads = await page
    .locator('link[rel="preload"][as="font"]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('href').split('/').pop()));

  expect(preloads.length, `preloading ${preloads.join(', ')} — re-measure with perf.mjs first`).toBe(1);
  expect(preloads[0]).toMatch(/^saira-condensed-800\.woff2$/);

  // and nothing but the stylesheet may hold up the first paint
  const blocking = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((r) => r.renderBlockingStatus === 'blocking')
      .map((r) => r.name.split('/').pop()),
  );
  expect(blocking, 'something new is blocking the first paint').toEqual(['styles.css']);
});

test('a wide screen gets a wide hero, and the picture never moves', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 900 });
  await page.goto('/index.html');

  const hero = page.locator('.slide.is-active .slide-img');
  // The hero runs the full width of the window. At 1800px the 1440 file is
  // being stretched, which is what made these photographs look soft; the
  // wider steps exist for exactly this and must actually be offered.
  await expect
    .poll(() => hero.evaluate((i) => i.currentSrc), { message: 'hero should take a wide variant' })
    .toMatch(/-(1920|2560)\.webp$/);

  // No drift. A scaled image is a resampled one, so motion here costs the
  // sharpness the wide variant was fetched for.
  const motion = await hero.evaluate((i) => {
    const cs = getComputedStyle(i);
    return { name: cs.animationName, transform: cs.transform };
  });
  expect(motion.name, 'the hero photograph must not animate').toBe('none');
  expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(motion.transform);

  // Each slide crops to its own subject rather than to the middle of the file.
  const positions = await page.locator('.slide-img').evaluateAll(
    (imgs) => imgs.map((i) => getComputedStyle(i).objectPosition));
  expect(new Set(positions).size, 'every slide uses the same crop').toBeGreaterThan(1);
});

test('a jump to a section lands below the sticky header, not behind it', async ({ page }) => {
  // The header is sticky, so a bare anchor jump puts the section's first line
  // underneath it. This used to be covered by a hardcoded 100px, which was a
  // guess at a height the header does not actually hold still: it grows with
  // the viewport and again when the webfont lands, and whenever the guess came
  // up short the eyebrow disappeared and the heading lost its top.
  for (const width of [1887, 1440, 1100, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/index.html?w=${width}#customer-films`);

    const header = page.locator('.site-head');
    await expect(header).toBeVisible();
    const box = await header.boundingBox();

    // the first line of the section, which is what went missing
    const heading = page.locator('#customer-films h2');

    await expect
      .poll(async () => (await heading.boundingBox()).y - (box.y + box.height),
        { message: `at ${width}px the section heading sits under the header` })
      .toBeGreaterThan(0);

    const headingTop = (await heading.boundingBox()).y;
    expect(headingTop, `at ${width}px the heading is clipped`).toBeGreaterThan(box.y + box.height);

    // and the offset should be tracking the real header, not a constant
    const measured = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--head-h').trim());
    expect(measured, 'the header height should be measured, not guessed').toMatch(/^\d+px$/);
    expect(Math.abs(parseInt(measured, 10) - box.height), 'measured height is stale')
      .toBeLessThanOrEqual(2);
  }
});

/* The live site once named 127.0.0.1 as its own address, and /contact.html
   redirects to /contact, so every address handed out has to be the short one. */
test('links, canonicals and the sitemap use addresses without .html', async ({ page }) => {
  for (const path of ['/', '/products', '/products/rotavator', '/guides', '/brochure', '/ta/', '/ta/about']) {
    const res = await page.goto(path);
    expect(res.status(), path).toBe(200);
    const long = await page.evaluate((here) => [
      ...[...document.querySelectorAll('a[href], link[rel=canonical], link[rel=alternate]')]
        .map((a) => a.getAttribute('href'))
        .filter((h) => /\.html([?#]|$)/.test(h) && (!/^https?:/.test(h) || h.startsWith(here))),
      ...[...document.querySelectorAll('script[type="application/ld+json"]')]
        .flatMap((s) => s.textContent.match(/[^"]*\.html/g) || []),
    ], new URL(page.url()).origin);
    expect(long, path).toEqual([]);
  }
  const xml = await (await page.request.get('/sitemap.xml')).text();
  expect(xml).not.toContain('.html');
});

test('the counts on the pages agree with the lists behind them', async ({ page }) => {
  const years = new Date().getFullYear() - 1988;
  await page.goto('/about');
  const about = await page.locator('main').innerText();
  expect(about).toContain('Five locations');
  expect(about).toContain(`${years} years of experience`);
  await page.goto('/');
  await expect(page.locator('.plate')).toContainText(`${years} years`);
  const ranges = await page.locator('.h-range').count();
  expect(ranges).toBe(8);
  await page.goto('/products');
  await expect(page.locator('.page-head .lede')).toContainText('Eight ranges');
});

test('an enquiry never names a machine nobody chose', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.locator('#f-machine option:checked')).toHaveText('Select a machine');
  for (const id of ['#f-name', '#f-phone']) await expect(page.locator(id)).toHaveAttribute('required', '');
  await page.evaluate(() => { window.open = () => null; });
  await page.fill('#f-name', 'Murugan');
  await page.click('#enquiry button[type="submit"]');
  await expect(page.locator('#f-phone')).toBeFocused();
  await page.fill('#f-phone', '9876543210');
  await page.click('#enquiry button[type="submit"]');
  await expect(page.locator('#form-note')).toContainText('Machine: not decided yet');
});

/* The shop reads these counts to see which pages bring work in. */
test('call, WhatsApp and enquiry taps are counted, and carry nothing personal', async ({ page }) => {
  await page.addInitScript(() => {
    window.sent = [];
    navigator.sendBeacon = (url, body) => { window.sent.push([url, body]); return true; };
    window.open = () => ({});
    // stay on the page: what is under test is the note, not the phone
    addEventListener('click', (e) => { if (e.target.closest('a[href^="tel:"],a[href*="wa.me"]')) e.preventDefault(); });
  });
  const sent = () => page.evaluate(() => window.sent.map(([url, b]) => ({ url, ...JSON.parse(b) })));

  await page.goto('/ta/');
  await page.locator('main a[href^="tel:"]').first().click();
  expect(await sent()).toEqual([
    { url: '/api/click', kind: 'call', about: '+919042350451', page: '/ta/' },
  ]);

  await page.goto('/ta/products');
  await page.locator('.card .card-price').first().click();
  expect(await sent()).toEqual([
    { url: '/api/click', kind: 'whatsapp', about: 'blades', page: '/ta/products' },
  ]);

  await page.goto('/products/blades.html');
  await page.locator('.model a[href*="wa.me"]').first().click();
  await page.locator('#enquiry [name="name"]').fill('Someone Private');
  await page.locator('#enquiry [name="phone"]').fill('9000000000');
  await page.locator('#enquiry [type="submit"]').click();
  expect(await sent()).toEqual([
    { url: '/api/click', kind: 'whatsapp', about: 'm-bull-power', page: '/products/blades' },
    { url: '/api/click', kind: 'enquiry', about: '', page: '/products/blades' },
  ]);
});

test('the counter keeps good taps, drops rubbish, and hides the totals', async () => {
  const { onRequestPost, indiaDay } = await import('../functions/api/click.js');
  const { onRequestGet, label } = await import('../functions/api/clicks.js');
  const kept = [];
  const CLICKS = { prepare: () => ({ bind: (...row) => ({ run: async () => { kept.push(row); } }) }) };
  const post = (body, origin = 'https://shop.test') => onRequestPost({
    env: { CLICKS },
    request: new Request('https://shop.test/api/click', { method: 'POST', headers: { origin }, body: JSON.stringify(body) }),
  });
  const good = { kind: 'call', about: '+919042350451', page: '/' };
  expect((await post(good)).status).toBe(204);
  expect(kept).toEqual([[indiaDay(), 'call', '+919042350451', '/']]);
  for (const bad of [
    { ...good, kind: 'other' }, { ...good, page: '<script>' }, { ...good, about: 'a name typed in' }, { ...good, page: '/' + 'a'.repeat(500) },
  ]) expect((await post(bad)).status).toBe(204);
  expect((await post(good, 'https://elsewhere.test')).status).toBe(204);
  expect(kept.length, 'only the real tap').toBe(1);
  expect(indiaDay(Date.UTC(2026, 11, 31, 19)), 'half past midnight in Namakkal').toBe('2027-01-01');

  const read = (env, key) => onRequestGet({ env, request: new Request('https://shop.test/api/clicks', { headers: key ? { authorization: `Bearer ${key}` } : {} }) });
  expect((await read({ CLICKS, STATS_KEY: 'k' })).status).toBe(401);
  expect((await read({ CLICKS, STATS_KEY: 'k' }, 'wrong')).status).toBe(401);
  expect((await read({ CLICKS }, 'undefined')).status, 'no key set means closed, not open').toBe(401);
  expect(label('+918807650277')).toContain('Myalampatti');
  const { products } = await import('../src/data.mjs');
  const { modelId } = await import('../src/layout.mjs');
  for (const m of products.flatMap((p) => p.models)) expect(label(modelId(m.name))).toBe(m.name);
});
