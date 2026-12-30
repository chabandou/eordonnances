import { chromium } from '@playwright/test';
import fs from 'node:fs';
const outDir = process.argv[2] || '/tmp/opencode/cap-app-bg';
const mode = process.argv[3] || 'h2d';
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
const startUrl = mode.startsWith('h2d') ? 'http://localhost:3000/' : 'http://localhost:3000/diseases';
await page.goto(startUrl, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
const client = await page.context().newCDPSession(page);
let frames = [];
const t0 = Date.now();
client.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const t = Date.now() - t0;
  const path = `${outDir}/${mode}-${String(frames.length).padStart(3,'0')}-${t}.jpg`;
  fs.writeFileSync(path, Buffer.from(data, 'base64'));
  frames.push({ path, t });
  try { await client.send('Page.screencastFrameAck', { sessionId }); } catch {}
});
await client.send('Page.startScreencast', { format: 'jpeg', quality: 85, everyNthFrame: 1 });
await page.waitForTimeout(100);
if (mode === 'h2d') {
  await page.locator('a[href="/diseases"]').first().click();
} else {
  await page.locator('a[href="/"]').first().click();
}
await page.waitForTimeout(2200);
await client.send('Page.stopScreencast');
console.log(JSON.stringify({ mode, frames: frames.length, times: frames.map(f => f.t), final: await page.evaluate(() => ({ path: location.pathname, vt: document.documentElement.dataset.vt })), errors }));
await browser.close();
