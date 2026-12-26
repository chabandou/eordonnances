import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:3000/diseases', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.screenshot({ path: '/tmp/opencode/app-diseases-rest.png' });
const info = await page.evaluate(() => {
  const shapes = [...document.querySelectorAll('.specialty-shape')];
  return shapes.map(el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { cls: el.className, rect: { x: r.x, y: r.y, w: r.width, h: r.height }, bg: cs.backgroundColor, clip: cs.clipPath, transform: cs.transform, left: cs.left, width: cs.width }; });
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
