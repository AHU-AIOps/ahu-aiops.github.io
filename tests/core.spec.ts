import { expect, test } from '@playwright/test';

import { navigation } from '@data/navigation';
import { siteConfig } from '@data/siteConfig';

import { attachAssetErrorListener, toUrl } from './fixtures/test-utils';

test('homepage loads without failed assets or uncaught errors', async ({
  page,
}) => {
  const errors: string[] = [];
  attachAssetErrorListener(page, errors);
  const response = await page.goto(toUrl('/'));
  expect(response?.ok()).toBe(true);
  expect(await page.title()).toContain(siteConfig.title);
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('keyboard users can skip navigation', async ({ page }) => {
  await page.goto(toUrl('/'));
  const skip = page.getByRole('link', { name: /skip to content/i });
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await skip.click({ trial: true });
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('navigation exposes configured links and opens a local page', async ({
  page,
  isMobile,
}) => {
  await page.goto(toUrl('/'));
  if (isMobile) await page.locator('#mobile-nav-toggle').click();
  const menu = page.locator(isMobile ? '#mobile-menu' : 'header nav');
  for (const item of navigation) {
    const link = menu
      .getByRole('link', { name: item.title, exact: true })
      .first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      'href',
      item.url.startsWith('/') ? toUrl(item.url) : item.url
    );
  }
  const local = navigation.find((n) => n.url.startsWith('/') && n.url !== '/');
  if (local) {
    await menu
      .getByRole('link', { name: local.title, exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(toUrl(local.url));
    await expect(page.getByRole('main')).toBeVisible();
  }
});

test('404 page explains missing content', async ({ page }) => {
  const response = await page.goto(toUrl('/404.html'));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex'
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  expect([200, 404]).toContain(response?.status());
  await expect(page.getByRole('heading', { level: 1 }).first()).toHaveText(
    /404|not found|未找到/i
  );
});
