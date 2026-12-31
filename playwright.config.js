import { defineConfig, devices } from '@playwright/test';

// Its own port, so a running dev preview on 4321 never collides with a test run.
const PORT = 4322;
const origin = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: origin },

  // Phone first: most regressions this suite exists for were phone regressions.
  // The desktop project is narrow in scope on purpose — it runs only
  // desktop.spec.js, for the parts of the page that do not exist on a phone:
  // the social rail (1300px and up), the nav dropdown, and pointer hover.
  projects: [
    { name: 'phone', testIgnore: /desktop\.spec\.js/, use: { ...devices['Pixel 7'] } },
    {
      name: 'small-phone',
      // The accessibility sweep runs on phone and desktop; a third width
      // would double its minute for findings that do not depend on width.
      testIgnore: /(desktop|a11y)\.spec\.js/,
      use: { ...devices['Pixel 7'], viewport: { width: 360, height: 640 } },
    },
    {
      name: 'desktop',
      testMatch: /(desktop|a11y)\.spec\.js/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],

  // Build against the test origin so the 404's <base> resolves locally, and
  // into its own folder: that origin must never end up in a dist/ to deploy.
  webServer: {
    command: 'node build.mjs && node serve.mjs',
    env: { SITE_ORIGIN: origin, SITE_DIST: '.test-dist', PORT: String(PORT) },
    url: `${origin}/index.html`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
