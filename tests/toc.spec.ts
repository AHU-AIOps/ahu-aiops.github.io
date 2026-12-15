import { expect, test } from '@playwright/test';

import { buildToc } from '@utils/toc';

import { toUrl } from './fixtures/test-utils';

test('contents preserve heading IDs and avoid collisions', () => {
  const html = '<h2 id="heading-1">A &amp; <em>B</em></h2>';
  expect(buildToc(html)).toEqual({ html, entries: [] });
  const result = buildToc(html + '<h3>Nested</h3>');
  expect(result.entries).toEqual([
    { id: 'heading-1', label: 'A & B', nested: false },
    { id: 'heading-2', label: 'Nested', nested: true },
  ]);
  expect(result.html).toContain('id="heading-2"');
});

test('contents are present before scripts run and link to focusable headings', async ({
  page,
  request,
}) => {
  const path = toUrl('/sitemap/');
  const html = await (await request.get(path)).text();
  expect(html).toContain('class="toc-link ');
  await page.goto(path);
  await page.locator('#toc-toggle-btn').click();
  const link = page.locator('#toc-list a').first();
  const target = await link.getAttribute('href');
  await link.click();
  await expect(page.locator(target!)).toBeFocused();
});
