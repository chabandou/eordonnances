import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true });
// mobile rest
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('http://localhost:3000/diseases', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/opencode/app-diseases-mobile-rest.png' });
  console.log('mobile errors', errs);
  await page.close();
}
// dark desktop rest
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  await page.goto('http://localhost:3000/diseases', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/opencode/app-diseases-dark-rest.png' });
  await page.close();
}
// detail open screenshot around transition
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/diseases', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.locator('a.vt-diseases-card[href^="/diseases/"]').first().click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: '/tmp/opencode/app-detail-open-350.png' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/opencode/app-detail-open-end.png' });
  console.log('detail state', await page.evaluate(() => ({ path: location.pathname, dialog: !!document.querySelector('[role="dialog"]'), vt: document.documentElement.dataset.vt })));
  await page.close();
}
await browser.close();
