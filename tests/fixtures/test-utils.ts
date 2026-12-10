import type { APIRequestContext, Page } from '@playwright/test';

import { siteConfig } from '@data/siteConfig';

export const rawUrl = process.env.ASTRO_URL || siteConfig.url;
const base = rawUrl ? new URL(rawUrl).pathname.replace(/\/+$/, '') : '';

export function toUrl(p: string): string {
  return `${base}${p.startsWith('/') ? p : `/${p}`}`;
}

/**
 * Attaches listeners to catch uncaught console errors and HTTP >= 400 responses
 * for static assets (images, stylesheets, scripts, icons, fonts).
 */
export function attachAssetErrorListener(
  page: Page,
  failedAssets: string[]
): void {
  page.on('response', (res) => {
    const status = res.status();
    const url = res.url();
    if (status >= 400) failedAssets.push(`${status}: ${url}`);
  });

  page.on('requestfailed', (request) => {
    if (
      !['image', 'stylesheet', 'script', 'font'].includes(
        request.resourceType()
      )
    )
      return;
    const reason = request.failure()?.errorText;
    if (reason !== 'net::ERR_ABORTED')
      failedAssets.push(`${reason}: ${request.url()}`);
  });

  page.on('pageerror', (err) => {
    failedAssets.push(`PageError: ${err.message}`);
  });
}

export async function searchIndex(request: APIRequestContext): Promise<
  {
    title: string;
    url: string;
    type: string;
    category?: string;
    keywords?: string;
  }[]
> {
  const res = await request.get(toUrl('/api/search.json'));
  if (!res.ok()) throw new Error('Search index unavailable: ' + res.status());

  return res.json();
}
