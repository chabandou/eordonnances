import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';

const outDir = '/tmp/opencode/design-recherche-frames';
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true });
for (const vp of [{ width: 1440, height: 900, tag: 'desktop' }, { width: 390, height: 844, tag: 'mobile' }]) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto('file://' + path.resolve('design/Recherche, variante B (glisse et incline)-html/Main-B.dc.html'), { waitUntil: 'load' });
  await page.waitForTimeout(300);
  // Pause all animations and seek each frame
  const times = vp.tag === 'desktop' ? [0, 60, 120, 180, 240, 300, 400, 500, 700, 900, 1200, 1700, 2500] : [0, 100, 200, 300, 500, 800];
  await page.evaluate(() => { document.getAnimations({ subtree: true }).forEach(a => a.pause()); });
  for (const t of times) {
    await page.evaluate((t) => { document.getAnimations({ subtree: true }).forEach(a => { a.currentTime = t; }); }, t);
    await page.screenshot({ path: `${outDir}/${vp.tag}-${String(t).padStart(4,'0')}.png` });
  }
  // Capture leaving animation: trigger click with reduced? Instead use the leave handler via dispatch on first nav-btn; its handler sets leaving after setState maybe play exit. Easier: add class is-leaving to root after resetting.
  await page.evaluate(() => {
    document.getAnimations({ subtree: true }).forEach(a => { a.cancel(); });
    document.querySelector('.page').classList.add('is-leaving');
    document.getAnimations({ subtree: true }).forEach(a => a.pause());
  });
  for (const t of [0, 100, 200, 300, 420, 560]) {
    await page.evaluate((t) => { document.getAnimations({ subtree: true }).forEach(a => { a.currentTime = t; }); }, t);
    await page.screenshot({ path: `${outDir}/${vp.tag}-leave-${String(t).padStart(4,'0')}.png` });
  }
  await page.close();
}
await browser.close();
console.log('done');
