const { chromium } = require('playwright');
const BASE = 'https://varun642002.github.io/ponnarsankar-tractors-site';
const PAGES = ['/', '/products/power-tiller.html', '/products/blades.html', '/subsidy.html', '/contact.html'];

(async () => {
  const browser = await chromium.launch();
  for (const path of PAGES) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      userAgent: 'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/120 Mobile',
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    // a rural 4G that is really a slow 3G: 400kbps down, 400ms round trip,
    // and a phone four times slower than this machine
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8, latency: 400,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const seen = [];
    page.on('response', async (r) => {
      try {
        const h = r.headers();
        seen.push({
          url: r.url().replace(BASE, ''),
          type: r.request().resourceType(),
          bytes: Number(h['content-length'] || 0),
          status: r.status(),
        });
      } catch {}
    });

    const t0 = Date.now();
    await page.goto(BASE + path, { waitUntil: 'load', timeout: 120000 });
    const loaded = Date.now() - t0;
    const vitals = await page.evaluate(() => new Promise((res) => {
      const out = { lcp: 0, cls: 0, lcpEl: '' };
      new PerformanceObserver((l) => {
        const e = l.getEntries().at(-1);
        out.lcp = Math.round(e.startTime);
        out.lcpEl = (e.element && (e.element.tagName + '.' + (e.element.className || '').split(' ')[0])) || e.url || '';
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) out.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      const nav = performance.getEntriesByType('navigation')[0];
      out.fcp = Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0);
      out.dcl = Math.round(nav?.domContentLoadedEventEnd || 0);
      setTimeout(() => res(out), 2500);
    }));

    const total = seen.reduce((a, r) => a + r.bytes, 0);
    const byType = {};
    for (const r of seen) byType[r.type] = (byType[r.type] || 0) + r.bytes;
    console.log(`\n=== ${path}`);
    console.log(`  load ${loaded}ms · FCP ${vitals.fcp}ms · LCP ${vitals.lcp}ms (${vitals.lcpEl}) · CLS ${vitals.cls.toFixed(3)}`);
    console.log(`  ${seen.length} requests, ${(total / 1024).toFixed(0)}KB`);
    console.log('  ' + Object.entries(byType).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${(v/1024).toFixed(0)}KB`).join(' · '));
    const heavy = seen.filter(r=>r.bytes>40*1024).sort((a,b)=>b.bytes-a.bytes).slice(0,6);
    heavy.forEach(r=>console.log(`    ${(r.bytes/1024).toFixed(0)}KB  ${r.url}`));
    const bad = seen.filter(r=>r.status>=400);
    if (bad.length) console.log('  FAILED:', bad.map(r=>r.status+' '+r.url).join(', '));
    await ctx.close();
  }
  await browser.close();
})();
