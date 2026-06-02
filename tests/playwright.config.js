const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './fase2',
  timeout: 170000,
  expect: { timeout: 170000 },
  fullyParallel: false,
  retries: 2,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:5174',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
