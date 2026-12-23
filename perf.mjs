/* Measure the site the way its readers meet it: a 400kbps connection with
 * 400ms of latency and a phone four times slower than this machine.
 *
 *     node perf.mjs                 # the deployed site
 *     node perf.mjs http://localhost:4321
 *
 * Not part of the build or of CI — it needs a browser and a minute, and the
 * numbers move with the weather. Run it after anything that changes what the
 * first screen fetches, and read FCP first: that is the moment the visitor
 * stops looking at a blank page.
 *
 * What it has caught so far: three hero slides downloading before the one on
 * screen could paint, product cards taking the 1440px file for a 284px box,
 * and a font preload jumping the queue ahead of the only render-blocking file.
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'https://varun642002.github.io/ponnarsankar-tractors-site';
const PAGES = ['/', '/products/power-tiller.html', '/products/blades.html', '/subsidy.html', '/contact.html'];

const browser = await chromium.launch();
for (const path of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8, latency: 400,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  const seen = [];
  page.on('response', (r) => {
    seen.push({ url: r.url().replace(BASE, ''), type: r.request().resourceType(),
      bytes: Number(r.headers()['content-length'] || 0), status: r.status() });
  });

  await page.goto(BASE + path, { waitUntil: 'load', timeout: 180000 });
  const v = await page.evaluate(() => new Promise((res) => {
    const o = { cls: 0 };
    new PerformanceObserver((l) => { const e = l.getEntries().at(-1); o.lcp = Math.round(e.startTime); })
      .observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) o.cls += e.value; })
      .observe({ type: 'layout-shift', buffered: true });
    o.fcp = Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0);
    o.blocking = performance.getEntriesByType('resource')
      .filter((r) => r.renderBlockingStatus === 'blocking')
      .map((r) => `${r.name.split('/').pop()} ${Math.round(r.responseEnd)}ms`);
    setTimeout(() => res(o), 2500);
  }));

  const kb = (n) => `${(n / 1024).toFixed(0)}KB`;
  const total = seen.reduce((a, r) => a + r.bytes, 0);
  const byType = {};
  for (const r of seen) byType[r.type] = (byType[r.type] || 0) + r.bytes;
  console.log(`\n=== ${path}`);
  console.log(`  FCP ${v.fcp}ms · LCP ${v.lcp}ms · CLS ${v.cls.toFixed(3)} · ${seen.length} requests, ${kb(total)}`);
  console.log(`  blocking first paint: ${v.blocking.join(', ') || 'nothing'}`);
  console.log('  ' + Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, b]) => `${k} ${kb(b)}`).join(' · '));
  const bad = seen.filter((r) => r.status >= 400);
  if (bad.length) console.log('  FAILED: ' + bad.map((r) => `${r.status} ${r.url}`).join(', '));
  await ctx.close();
}
await browser.close();
