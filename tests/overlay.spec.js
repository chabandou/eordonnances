const { test, expect } = require('@playwright/test');
require('dotenv').config();

const base = process.env.BASE_URL || 'http://localhost:3000';

// Routing behavior is browser-agnostic; keep both mobile projects on Chromium so the suite does not require WebKit.
test.use({ browserName: 'chromium' });

// textContent avoids CSS text-transform (e.g. `capitalize`) that changes innerText.
async function textOf(locator) {
  return (await locator.textContent()).replace(/\s+/g, ' ').trim();
}

async function firstCardInfo(page) {
  const card = page.locator('main a[href^="/diseases/"]').first();
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('href', /^\/diseases\/[0-9a-f]{24}/i);
  const href = await card.getAttribute('href');
  const id = new URL(href, base).pathname.split('/')[2];
  expect(id).toMatch(/^[0-9a-f]{24}$/i);
  const name = await textOf(card.locator('h2'));
  expect(name).not.toBe('');
  return { card, href, id, name };
}

async function openOverlay(page, info) {
  await page.evaluate(() => {
    window.__overlayMarker = 'kept';
  });
  await info.card.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/diseases/${info.id}`);
  await expect(dialog.getByRole('heading', { level: 1 })).toHaveText(info.name);
  return dialog;
}

test('clicking the first disease card opens the overlay', async ({ page }) => {
  await page.goto(`${base}/diseases`);
  const info = await firstCardInfo(page);
  await openOverlay(page, info);
});

test('Escape closes the overlay without reloading the list', async ({ page }) => {
  await page.goto(`${base}/diseases`);
  const info = await firstCardInfo(page);
  const dialog = await openOverlay(page, info);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => new URL(page.url()).pathname).toBe('/diseases');
  await expect(page.locator('main a[href^="/diseases/"]').first()).toHaveAttribute('href', info.href);
  await expect(page.locator('main a[href^="/diseases/"]').first()).toBeVisible();
  expect(await page.evaluate(() => window.__overlayMarker)).toBe('kept');
});

test('RECHERCHE closes the overlay and restores the specialty filter', async ({ page }) => {
  await page.goto(`${base}/diseases`);
  const unfiltered = page.locator('main a[href^="/diseases/"]').first();
  await expect(unfiltered).toBeVisible();
  const specialty = await textOf(unfiltered.locator('p').first());
  expect(specialty).not.toBe('');

  await page.goto(`${base}/diseases?specialty=${encodeURIComponent(specialty)}`);
  const info = await firstCardInfo(page);
  const listUrl = new URL(page.url());
  const listPathAndQuery = listUrl.pathname + listUrl.search;
  expect(listUrl.searchParams.get('specialty')).toBe(specialty);
  const dialog = await openOverlay(page, info);

  await dialog.getByRole('button', { name: 'RECHERCHE' }).click();
  await expect(dialog).toHaveCount(0);
  await expect
    .poll(() => {
      const url = new URL(page.url());
      return url.pathname + url.search;
    })
    .toBe(listPathAndQuery);
  await expect(page.locator('main a[href^="/diseases/"]').first()).toHaveAttribute('href', info.href);
  await expect(page.locator('main a[href^="/diseases/"]').first()).toBeVisible();
  expect(await page.evaluate(() => window.__overlayMarker)).toBe('kept');
});

test('a direct visit renders the standalone page without a dialog', async ({ page }) => {
  await page.goto(`${base}/diseases`);
  const info = await firstCardInfo(page);

  const response = await page.goto(`${base}${info.href}`);
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(info.name);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('reloading the overlay URL renders the standalone page', async ({ page }) => {
  await page.goto(`${base}/diseases`);
  const info = await firstCardInfo(page);
  await openOverlay(page, info);

  await page.reload();
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/diseases/${info.id}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(info.name);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('malformed and unknown disease ids return 404', async ({ page }) => {
  const malformed = await page.goto(`${base}/diseases/zzz`);
  expect(malformed.status()).toBe(404);

  const unknown = await page.goto(`${base}/diseases/000000000000000000000000`);
  expect(unknown.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Maladie introuvable' })).toBeVisible();
});

test('loading the list and opening a disease makes no 307 RSC prefetch retries', async ({ page }) => {
  const retries = [];
  page.on('response', (response) => {
    if (response.status() === 307 && response.url().includes('_rsc=')) {
      retries.push(response.url());
    }
  });

  await page.goto(`${base}/diseases`);
  await page.waitForLoadState('networkidle');
  const info = await firstCardInfo(page);
  const dialog = await openOverlay(page, info);
  await expect(dialog).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(300);

  expect(retries).toHaveLength(0);
});
