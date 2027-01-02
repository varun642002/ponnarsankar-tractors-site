import { test, expect } from '@playwright/test';

/* Meta checks this address for the PST Post Scheduler app. If the page goes
 * missing, the app can be taken offline. */
for (const [path, heading] of [['/privacy', 'Privacy policy'], ['/ta/privacy', 'தனியுரிமைக் கொள்கை']]) {
  test(`${path} opens and says how to have details deleted`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(heading);
    await expect(page.locator('main')).toContainText('PST Post Scheduler');
    await expect(page.locator('main')).toContainText('+91 90423 50451');
  });
}

test('every page links to the privacy policy at the foot', async ({ page }) => {
  for (const path of ['/', '/products/power-tiller', '/guides', '/ta/contact']) {
    await page.goto(path);
    await expect(page.locator('footer.foot a[href$="privacy"]'), path).toHaveCount(1);
  }
});
