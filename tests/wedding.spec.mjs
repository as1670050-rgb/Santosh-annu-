import { test, expect } from '@playwright/test';

test('wedding invitation opens, shows events and location cards on mobile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: /Tap to Open/i })).toBeVisible();
  await page.getByRole('button', { name: /Tap to Open/i }).click();
  await expect(page.locator('.cosmos')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.curtains')).toHaveCount(1);
  const webgl = await page.evaluate(() => {
    try {
      const probe = document.createElement('canvas');
      return !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    } catch { return false; }
  });
  const canvas = page.locator('.universe-3d canvas');
  if (webgl) {
    await expect.poll(async () => canvas.count(), { timeout: 6000 }).toBeGreaterThan(0);
    await expect(page.locator('.cosmos')).toHaveClass(/webgl-ready/);
    const canvasSize = await canvas.evaluate(el => ({ width: el.width, height: el.height }));
    expect(canvasSize.width).toBeGreaterThan(0);
    expect(canvasSize.height).toBeGreaterThan(0);
  } else {
    console.info('WebGL unavailable in test browser: CSS fallback inspected');
    await expect(page.locator('.cosmos .earth-svg')).toHaveCount(1);
  }
  await page.getByRole('button', { name: /निमंत्रण देखें/ }).click();
  await expect(page.locator('main.paper')).toBeVisible({ timeout: 8000 });
  await expect(page.getByText('संतोष कुमार', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('तन्नु कुमारी', { exact: false }).first()).toBeVisible();
  await expect(page.locator('.count strong')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'बारात स्थल' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'भोज स्थल', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'बारात का लोकेशन देखें' })).toHaveAttribute('href', /google\.com\/maps/);
  await expect(page.getByRole('link', { name: 'भोज स्थल का लोकेशन देखें' })).toHaveAttribute('href', /google\.com\/maps/);
  await expect(page.locator('.heart canvas')).toHaveCount(1);
  const photo = page.locator('.heart img');
  await expect(photo).toHaveCount(1);
  await expect.poll(async () => photo.evaluate(el => el.complete && el.naturalWidth > 0), { timeout: 10000 }).toBe(true);
  await page.getByRole('button', { name: 'पूरी तस्वीर देखें' }).click();
  await expect(page.locator('.heart canvas')).toHaveClass(/scratched/);
  await page.screenshot({ path: 'test-results/mobile-invitation.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('cinematic universe transitions automatically into invitation on desktop', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Tap to Open/i }).click();
  await expect(page.locator('.cosmos')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('.cosmos .blessing-message')).toHaveText('गणपति बप्पा का मंगल आशीर्वाद');
  await expect(page.locator('.paper')).toBeVisible({ timeout: 16000 });
  await expect(page.getByRole('button', { name: /एनिमेशन फिर देखें/ })).toBeVisible();
  await page.screenshot({ path: 'test-results/desktop-invitation.png', fullPage: true });
  expect(errors).toEqual([]);
});
