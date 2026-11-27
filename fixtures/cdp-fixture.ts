import { test as base, chromium } from '@playwright/test';

export const test = base.extend({
  page: async ({}, use) => {
    const browser = await chromium.connectOverCDP('http://localhost:9222');
    const context = browser.contexts()[0];
    await context.clearCookies();
    const page = await context.newPage();
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';
