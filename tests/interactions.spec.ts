import { expect, test } from '@playwright/test';

import { navigation } from '@data/navigation';
import { siteConfig } from '@data/siteConfig';
import { formatInline } from '@utils/inline';

import { searchIndex, toUrl } from './fixtures/test-utils';

test('theme selection survives reload', async ({ page }) => {
  await page.goto(toUrl('/'));
  const html = page.locator('html');
  const before = await html.getAttribute('data-theme');
  await page.locator('.theme-toggle-btn:visible').first().click();
  const next = before === 'dark' ? 'light' : 'dark';
  await expect(html).toHaveAttribute('data-theme', next);
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', next);
});

test('theme tabs support keyboard navigation in short windows', async ({
  page,
  isMobile,
}) => {
  test.skip(!siteConfig.theme?.picker, 'Theme picker disabled');
  await page.setViewportSize({ width: isMobile ? 667 : 812, height: 320 });
  await page.goto(toUrl('/'));
  const trigger = page.locator('.theme-picker-btn:visible');
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Theme presets' });
  await expect(dialog.getByRole('button', { name: 'Reset' })).toBeInViewport({
    ratio: 1,
  });
  await page.keyboard.press('Tab');
  const selected = dialog.getByRole('tab', { selected: true });
  await expect(selected).toBeFocused();
  const previous = await selected.getAttribute('id');
  await page.keyboard.press('ArrowRight');
  await expect(selected).not.toHaveAttribute('id', previous!);
  await expect(selected).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('closing topics immediately removes the options from tab order', async ({
  page,
}) => {
  await page.goto(toUrl('/publications/'));
  const toggle = page.locator('#pub-topic-toggle');
  const panel = page.locator('#pub-topics');
  await toggle.press('Enter');
  await expect(panel).toHaveCSS('opacity', '1');
  await toggle.press('Enter');
  await page.keyboard.press('Tab');
  await expect(panel).toHaveJSProperty('inert', true);
  await expect(panel.locator(':focus')).toHaveCount(0);
});

test('search opens, clears on Escape and follows a result', async ({
  page,
  request,
  isMobile,
}) => {
  const entries = await searchIndex(request);
  const entry = entries.find(
    (item) => item.title.trim().length >= 3 && !item.title.includes('<')
  );
  test.skip(!entry, 'No searchable plain-text titles');
  const title = await page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');

    return doc.body.textContent.trim();
  }, entry!.title);
  await page.goto(toUrl('/'));
  const open = page.locator('.search-trigger-btn:visible').first();
  await open.click();
  const input = page.locator('#search-input');
  await input.fill(title);
  const first = page.locator('.search-result-item').first();
  await expect(first).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(input).toBeHidden();
  if (isMobile) await open.click();
  else await page.keyboard.press('ControlOrMeta+KeyK');
  await expect(input).toHaveValue('');
  await input.fill(title);
  await expect(first).toContainText(title);
  await expect(first).toHaveAttribute('role', 'option');
  await expect(first).toHaveAttribute('tabindex', '-1');
  await expect(first.locator('a, button')).toHaveCount(0);
  const target = await first.getAttribute('href');
  expect(target).toBeTruthy();
  if (isMobile) await first.click();
  else {
    await page.keyboard.press('ArrowDown');
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(target!);
});

test('search matches punctuation in encoded titles', async ({ page }) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [{ title: 'Author&#39;s R&amp;D', url: toUrl('/'), type: 'Page' }],
    })
  );
  await page.goto(toUrl('/'));
  await page.locator('.search-trigger-btn:visible').first().click();
  await page.locator('#search-input').fill("Author's R&D");
  await expect(page.locator('.search-result-title')).toHaveText("Author's R&D");
});

test('publication search matches authors, DOI, venue and year', async ({
  page,
}) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [
        {
          title: 'Example paper',
          url: toUrl('/publications/'),
          type: 'Publication',
          keywords: 'Jane Smith 10.1234/Example ICSE 2026',
        },
        {
          title: 'Other paper',
          url: toUrl('/'),
          type: 'Publication',
          keywords: 'John Smith ICSE 2025',
        },
      ],
    })
  );
  await page.goto(toUrl('/'));
  await page.locator('.search-trigger-btn:visible').first().click();
  const input = page.locator('#search-input');
  for (const query of [
    'Jane',
    '10.1234/example',
    'https://doi.org/10.1234/EXAMPLE',
    'smith icse 2026',
  ]) {
    await input.fill(query);
    await expect(page.locator('.search-result-title')).toHaveText(
      'Example paper'
    );
    await input.clear();
    await expect(page.locator('.search-result-title')).toHaveCount(0);
  }
});

test('search modal traps focus within dialog when open', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Desktop focus trapping test');

  await page.goto(toUrl('/'));
  const searchBtn = page.locator('.search-trigger-btn:visible').first();
  await searchBtn.click();

  const modal = page.locator('#search-modal');
  await expect(modal).toBeVisible();

  const searchInput = page.locator('#search-input');
  await expect(searchInput).toBeFocused();

  await page.keyboard.press('Tab');
  const closeBtn = page.locator('#search-close-btn');
  await expect(closeBtn).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(searchInput).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(closeBtn).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(modal).not.toBeVisible();
});

test('publication filters show the selected category and reset', async ({
  page,
  request,
}) => {
  const items = await searchIndex(request);
  test.skip(!items.some((i) => i.type === 'Publication'), 'No publications');
  await page.goto(toUrl('/publications/'));
  const sections = page.locator('section[data-category]');
  const keys = await sections.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute('data-category'))
  );
  expect(keys.length).toBeGreaterThan(0);
  test.skip(keys.length < 2, 'Only one category');
  for (const key of keys) {
    await page.locator('button[data-filter="' + key + '"]').click();
    await expect(page.locator('section[data-category]:visible')).toHaveCount(1);
    await expect(
      page.locator('section[data-category]:visible')
    ).toHaveAttribute('data-category', key!);
  }
  const all = page.locator('button[data-filter="all"]');
  await all.click();
  await expect(page.locator('section[data-category]:visible')).toHaveCount(
    keys.length
  );
  await all.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('button[data-filter]:focus')).toHaveAttribute(
    'aria-selected',
    'true'
  );
});

test('publication topics combine with search and survive reload', async ({
  page,
}) => {
  await page.goto(toUrl('/publications/'));
  const cards = page.locator('[data-topics]:visible');
  const total = await cards.count();
  const badge = page.locator('button[data-topic]').first();
  test.skip(!(await badge.count()), 'No tagged publications');
  const paper = badge.locator('xpath=ancestor::article');
  const title = (await paper.locator('h3').innerText()).trim();
  const category = await paper
    .locator('xpath=ancestor::section[@data-category]')
    .getAttribute('data-category');
  const slug = await badge.getAttribute('data-topic');
  await badge.click();
  await expect(
    page.locator(`#pub-topics input[value="${slug}"]`)
  ).toBeChecked();
  await page.locator(`button[data-filter="${category}"]`).click();
  const query = page.getByRole('searchbox', { name: 'Search publications' });
  await query.fill(title);
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(query).toHaveValue(title);
  await expect(cards).toContainText(title);
  await expect(
    page.locator(`#pub-topics input[value="${slug}"]`)
  ).toBeChecked();
  await query.fill('nonexistent-publication-probe');
  await expect(cards).toHaveCount(0);
  await expect(page.locator('#pub-status')).toHaveText(
    'No matching publications'
  );
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(cards).toHaveCount(total);
  await expect(page).toHaveURL(toUrl('/publications/'));
});

test('shared topics intersect and can be removed individually', async ({
  page,
}) => {
  await page.goto(toUrl('/publications/'));
  const papers = await page
    .locator('[data-topics]')
    .evaluateAll((cards) =>
      cards.map((card) =>
        (card.getAttribute('data-topics') || '').split(' ').filter(Boolean)
      )
    );
  const pair = papers.find((topics) => topics.length >= 2);
  test.skip(!pair, 'No publication with two topics');
  const [first, second] = pair!;
  await page.goto(toUrl('/publications/?topic=' + encodeURIComponent(first)));
  await page.locator('#pub-topic-toggle').click();
  const option = (slug: string) =>
    page.locator(`#pub-topics input[value="${slug}"]`);
  await expect(option(first)).toBeChecked();
  await option(second).check();
  const visible = page.locator('[data-topics]:visible');
  await expect(visible).toHaveCount(
    papers.filter((tags) => tags.includes(first) && tags.includes(second))
      .length
  );
  expect(new URL(page.url()).searchParams.getAll('topic').sort()).toEqual(
    [first, second].sort()
  );
  await page.reload();
  await expect(option(first)).toBeChecked();
  await expect(option(second)).toBeChecked();
  await page.locator(`button[data-remove-topic="${first}"]`).click();
  await expect(option(first)).not.toBeChecked();
  await expect(visible).toHaveCount(
    papers.filter((tags) => tags.includes(second)).length
  );
});

test('BibTeX can be opened, copied and downloaded', async ({
  page,
  request,
}) => {
  test.skip(
    !(await searchIndex(request)).some((i) => i.type === 'Publication'),
    'No publications'
  );
  await page.goto(toUrl('/publications/'));
  const buttons = page.locator('.bibtex-toggle-btn');
  test.skip(!(await buttons.count()), 'No BibTeX entries');
  const toggle = buttons.first();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const box = page.locator('.bibtex-box:visible').first();
  await expect(box.locator('pre')).toHaveJSProperty('tabIndex', 0);
  const citation = (await box.locator('code').first().innerText()).trim();
  expect(citation).toMatch(/^@/);
  await box.locator('.copy-bibtex-btn').click();
  await expect
    .poll(() =>
      page.evaluate(async () => (await navigator.clipboard.readText()).trim())
    )
    .toBe(citation);
  await expect(box.locator('a[download]')).toBeVisible();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(box).toBeHidden();
});

const mockIndex = [{ title: 'Probe title', type: 'Blog', url: toUrl('/') }];

test('search loads math styles when a result contains a formula', async ({
  page,
}) => {
  await page.route('**/api/search.json', (route) =>
    route.fulfill({
      json: [{ ...mockIndex[0], title: formatInline('Probe $x^2$') }],
    })
  );
  await page.goto(toUrl('/'));
  await page.locator('.search-trigger-btn:visible').first().click();
  await page.locator('#search-input').fill('Probe');
  await expect(page.locator('#search-list .katex')).toHaveCSS(
    'font-family',
    /KaTeX_Main/
  );
  await expect(page.locator('link[data-math-styles]')).toHaveCount(1);
});

test('search retries a failed index without losing the query', async ({
  page,
}) => {
  let offline = true;
  await page.route('**/api/search.json', (route) =>
    route.fulfill(offline ? { status: 503 } : { json: mockIndex })
  );
  await page.goto(toUrl('/'));
  await page.locator('.search-trigger-btn:visible').first().click();
  await page.locator('#search-input').fill('Probe');
  await expect(page.locator('#search-error')).toBeVisible();
  offline = false;
  await page.locator('#search-retry').click();
  await expect(page.locator('.search-result-item')).toContainText(
    'Probe title'
  );
  await expect(page.locator('#search-error')).toBeHidden();
});

test('late search responses cannot repopulate a reopened dialog', async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/search.json', async (route) => {
    await gate;
    await route.fulfill({ json: mockIndex });
  });
  await page.goto(toUrl('/'));
  const open = page.locator('.search-trigger-btn:visible').first();
  await open.click();
  const input = page.locator('#search-input');
  await input.fill('Probe');
  // Let the input debounce expire while the index is still pending.
  await page.waitForTimeout(150);
  await page.keyboard.press('Escape');
  await expect(input).toBeHidden();
  await open.click();
  const response = page.waitForResponse('**/api/search.json');
  release();
  await (await response).finished();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
  await expect(input).toHaveValue('');
  await expect(page.locator('.search-result-item')).toHaveCount(0);
});

test('dark navigation preserves the palette during the swap', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
    localStorage.setItem('theme-dark-preset', 'nord');
    localStorage.setItem('theme-light-preset', 'nord-light');
  });
  await page.goto(toUrl('/'));
  const expected = await page.evaluate(() => {
    function snapshot() {
      const root = document.documentElement;

      return {
        theme: root.dataset.theme,
        dark: root.dataset.darkPreset,
        light: root.dataset.lightPreset,
        chrome: document
          .querySelector('meta[name="theme-color"]')
          ?.getAttribute('content'),
        background: getComputedStyle(document.body).backgroundColor,
      };
    }
    // Sample before the normal after-swap listener can restore a missing theme.
    document.addEventListener(
      'astro:after-swap',
      () => {
        sessionStorage.setItem('swapPalette', JSON.stringify(snapshot()));
      },
      { capture: true, once: true }
    );

    return snapshot();
  });
  expect(expected.theme).toBe('dark');
  if (isMobile) await page.locator('#mobile-nav-toggle').click();
  const menu = page.locator(isMobile ? '#mobile-menu' : 'header nav');
  const local = navigation.find(
    (item) => item.url.startsWith('/') && item.url !== '/'
  );
  test.skip(!local, 'No local navigation target');
  const link = menu
    .getByRole('link', { name: local!.title, exact: true })
    .first();
  await link.click();
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('swapPalette')))
    .toBe(JSON.stringify(expected));
  await expect(page.locator('html')).toHaveCSS(
    'background-color',
    expected.background
  );
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});
