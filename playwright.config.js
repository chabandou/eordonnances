// @ts-check
const { devices } = require('@playwright/test');
require('dotenv').config();

// /diseases/add is behind HTTP Basic auth; hand the admin credentials to the browser.
const httpCredentials =
  process.env.ADMIN_USER && process.env.ADMIN_PASSWORD
    ? { username: process.env.ADMIN_USER, password: process.env.ADMIN_PASSWORD }
    : undefined;

/** @type {import('@playwright/test').PlaywrightTestConfig} */
module.exports = {
  timeout: 60000,
  testDir: 'tests',
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 10000,
    trace: 'on-first-retry',
    ...(httpCredentials && { httpCredentials }),
  },
  projects: [
    {
      name: 'mobile-iphone12',
      use: { ...devices['iPhone 12'] },
    },
    {
      name: 'mobile-pixel2',
      use: { viewport: { width: 411, height: 731 }, userAgent: 'Pixel 2' },
    },
  ],
};
