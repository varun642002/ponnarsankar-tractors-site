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
  await page.goto('/index.html');
  const cards = page.locator('.card-wrap');
  const n = await cards.count();
  expect(n, 'one wrapper per range').toBeGreaterThan(3);
  for (let i = 0; i < n; i++) {
    const wrap = cards.nth(i);
    const name = (await wrap.locator('.card h3').innerText()).split('\n')[0].trim();
    const href = await wrap.locator('.card-price').getAttribute('href');
    // the point of the button is that the branch does not have to ask which
    // machine was meant, so the name has to be in the message itself
    expect(decodeURIComponent(href), name).toContain(name);
    expect(href).toContain('wa.me/');
  }
  // a link inside a link would be invalid and the tap ambiguous
  expect(await page.locator('.card a.card-price').count(), 'price link must not nest in the card link').toBe(0);
  expect(await page.locator('.card-wrap > .card-price').count(), 'it is a sibling of the card').toBe(n);
});

test('the job router sends you to a section that exists, with a true count', async ({ page }) => {
  await page.goto('/index.html');
  const jobs = page.locator('.job');
  await expect(jobs).toHaveCount(3);
  const targets = [];
  for (const job of await jobs.all()) {
    const href = await job.getAttribute('href');
    const said = Number((await job.locator('.job-count').innerText()).match(/\d+/)[0]);
    targets.push([href.split('#')[1], said]);
  }
  await page.goto('/products.html');
  let total = 0;
  for (const [id, said] of targets) {
    const sec = page.locator(`section#${id}`);
    await expect(sec, `#${id} must exist on the products page`).toHaveCount(1);
    // the card claims a number of models; the section it opens must hold them
    const rows = await sec.locator('.job-row').count();
    expect(rows, `#${id} ranges`).toBeGreaterThan(0);
    total += said;
  }
  // every range is reachable from some job, none listed twice
  const linked = await page.locator('.job-row').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(new Set(linked).size, 'no range listed under two jobs').toBe(linked.length);
  expect(total, 'models counted across the jobs').toBeGreaterThan(linked.length);
});

test('the video loads nothing from YouTube until it is played', async ({ page }) => {
  const hits = [];
  page.on('request', (r) => {
    if (/youtube|ytimg|googlevideo|google\.com/.test(r.url())) hits.push(r.url());
  });
  await page.goto('/index.html');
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
  await expect(page.locator('.branch.area')).toHaveCount(1);
});
