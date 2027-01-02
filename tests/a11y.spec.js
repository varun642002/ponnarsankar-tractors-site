/* Every page, checked against WCAG with axe-core.
 *
 * axe comes from node_modules at an exact version, not from a CDN: CI must
 * not depend on cdnjs being up, and a checker that silently changes version
 * is a checker whose result you cannot read.
 *
 * The first run of this found ten kinds of defect, 52 of them contrast. The
 * ones worth naming, because they are the ones that come back:
 *  - the hero's hidden slides kept their links in the tab order, so a
 *    keyboard landed on buttons nobody could see;
 *  - role="region" sat on a <ul>, which replaced its list role and left the
 *    items inside it belonging to nothing;
 *  - the shop's own phone numbers sat at 3.8:1 on glass, read outdoors;
 *  - tables that scroll sideways could not be scrolled from a keyboard.
 */
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core'), 'utf8');

const PAGES = [
  '/',
  '/products.html',
  '/products/power-tiller.html',
  '/products/blades.html',
  '/subsidy.html',
  '/privacy.html',
  '/branches.html',
  '/contact.html',
  '/about.html',
  '/guides.html',
  '/guides/choosing-a-power-tiller.html',
  '/brochure.html',
  '/404.html',
];

for (const path of PAGES) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await page.addScriptTag({ content: AXE });
    const { violations } = await page.evaluate(async () =>
      window.axe.run(document, { resultTypes: ['violations'] }),
    );

    // the failure has to say what and where, or nobody can act on it
    const told = violations.map(
      (v) =>
        `${v.impact}: ${v.id} — ${v.help}\n      ${v.nodes
          .slice(0, 3)
          .map((n) => n.html.replace(/\s+/g, ' ').slice(0, 90))
          .join('\n      ')}`,
    );
    expect(told, told.join('\n    ')).toEqual([]);
  });
}
