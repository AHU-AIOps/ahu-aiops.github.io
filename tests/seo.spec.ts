import { globSync, readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import { rehypeUrls } from '@plugins/rehype-urls';
import { assertSearchPages } from '@plugins/search-pages';
import { contentTitle, permalink, resourceUrl } from '@utils/content-fields';
import { formatInline, toPlainText } from '@utils/inline';
import {
  assertUniqueDois,
  citationDetails,
  doiUrl,
  normalizeDoi,
  publicationAuthors,
  publicationVenue,
} from '@utils/publication';
import {
  publicationLinks,
  resolvePublicationLinks,
} from '@utils/publication-links';

import { rawUrl, searchIndex, toUrl } from './fixtures/test-utils';

test('homepage canonical and social metadata identify the deployed site', async ({
  page,
  request,
}) => {
  await page.goto(toUrl('/'));
  const expected = new URL(toUrl('/'), rawUrl).href;
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    expected
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    expected
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    /\S/
  );
  const image = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content');
  expect(image).toBeTruthy();
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image'
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    image!
  );
  await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute(
    'content',
    /\S/
  );
  if (image?.endsWith('/og/default.png')) {
    await expect(
      page.locator('meta[property="og:image:width"]')
    ).toHaveAttribute('content', '1200');
    await expect(
      page.locator('meta[property="og:image:height"]')
    ).toHaveAttribute('content', '630');
  }
  const url = new URL(image!, expected);
  if (url.origin === new URL(expected).origin)
    expect((await request.get(url.pathname)).ok()).toBe(true);
});

test('search index has usable entries', async ({ page, request }) => {
  const items = await searchIndex(request);
  expect(Array.isArray(items)).toBe(true);
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) {
    expect(item.title).toMatch(/\S/);
    expect(item.title).not.toMatch(/<a\b/i);
    expect(item.url).toMatch(/^\//);
    expect(item.type).toMatch(/\S/);
    expect(item.url).not.toMatch(/^\/\//);
    const response = await request.get(item.url, { maxRedirects: 0 });
    expect(response.status(), item.url).toBe(200);
    expect(response.headers()['content-type'], item.url).toContain('text/html');
    const fragment = new URL(item.url, rawUrl).hash;
    if (fragment) {
      const exists = await page.evaluate(
        ({ html, id }) =>
          !!new DOMParser()
            .parseFromString(html, 'text/html')
            .getElementById(id),
        {
          html: await response.text(),
          id: decodeURIComponent(fragment.slice(1)),
        }
      );
      expect(exists, item.url).toBe(true);
    }
    await response.dispose();
  }
});

test('citation metadata uses page ranges and preserves article identifiers in BibTeX only', () => {
  expect(
    citationDetails(
      '@article{example, volume={34}, number="12", pages={15--28}}'
    )
  ).toEqual({ volume: '34', issue: '12', firstPage: '15', lastPage: '28' });
  expect(citationDetails('pages={e2495}').firstPage).toBeUndefined();
});

test('publication authors preserve order and omit unknown names', () => {
  const bibtex = '@article{sample, author={Doe, Jane and Smith, Alex}}';
  const authors = ['Alex Smith', 'Jane Doe'];
  expect(publicationAuthors({ authors, bibtex }).map((a) => a.name)).toEqual(
    authors
  );
  expect(publicationAuthors({ bibtex }).map((a) => a.name)).toEqual([
    'Doe, Jane',
    'Smith, Alex',
  ]);
  expect(publicationAuthors({})).toEqual([]);
});

test('BibTeX splits only between authors outside protected groups', () => {
  for (const value of [
    '{{Research and {Development}} and Smith, Jane}',
    '"{Research and {Development}} AND Smith, Jane"',
  ]) {
    expect(
      publicationAuthors({ bibtex: `@article{key, author = ${value}}` })
    ).toEqual([
      { '@type': 'Organization', name: 'Research and Development' },
      { '@type': 'Person', name: 'Smith, Jane' },
    ]);
  }
  expect(
    publicationAuthors({ bibtex: '@article{key, author={Unclosed' })
  ).toEqual([]);
});

test('publication categories keep venue metadata separate', () => {
  expect(publicationVenue('books', 'Press')).toMatchObject({
    isBook: true,
    publisher: 'Press',
    journalTitle: undefined,
  });
  expect(publicationVenue('journals', 'Journal')).toMatchObject({
    journalTitle: 'Journal',
    conferenceTitle: undefined,
  });
  expect(publicationVenue('conferences', 'Event')).toMatchObject({
    conferenceTitle: 'Event',
    journalTitle: undefined,
  });
  expect(publicationVenue('preprints', 'Archive')).toEqual({ isBook: false });
});

test('publication resources reject malformed and unsafe links', () => {
  for (const field of ['pdf_url', 'code_url', 'slides_url', 'paper_url']) {
    for (const url of [
      '',
      'javascript:alert(1)',
      '//other.test/path',
      'https://',
      '/bad path',
      'https://bad host',
      '/bad%xx',
    ]) {
      expect(publicationLinks.safeParse({ [field]: url }).success, url).toBe(
        false
      );
    }
  }
  expect(
    publicationLinks.safeParse({
      pdf_url: '/files/paper.pdf',
      slides_url: 'http://example.org/talk',
      code_url: 'https://example.org/code',
    }).success
  ).toBe(true);
});

test('DOI aliases merge, conflicts and duplicate records are detected', () => {
  const doi = '10.1234/Alpha';
  const paper_url = 'https://doi.org/10.1234/alpha';
  const links = (fields: object) =>
    resolvePublicationLinks(publicationLinks.parse(fields));
  expect(links({ doi, paper_url })).toEqual({ doi, paper_url: undefined });
  expect(links({ paper_url })?.doi).toBe('10.1234/alpha');
  expect(
    links({ doi, paper_url: 'https://example.org/paper' })?.paper_url
  ).toBe('https://example.org/paper');
  expect(links({ doi: '10.1234/beta', paper_url })).toBeUndefined();
  expect(() =>
    assertUniqueDois([
      { id: 'one', data: { doi } },
      { id: 'two', data: { doi: paper_url } },
    ])
  ).toThrow(/Duplicate DOI.*one.*two/);
  assertUniqueDois([
    { id: 'one', data: {} },
    { id: 'two', data: {} },
  ]);
});

test('DOI resolver links preserve identifier punctuation', () => {
  const id = '10.1234/Example#1';
  const url = 'https://doi.org/10.1234/Example%231';
  expect(normalizeDoi(url)).toBe(id);
  expect(normalizeDoi(id)).toBe(id);
  expect(doiUrl(id)).toBe(url);
});

test('citation metadata matches each populated publication category', async ({
  request,
  page,
}) => {
  const items = await searchIndex(request);
  const categories = new Set<string>();
  for (const paper of items.filter((i) => i.type === 'Publication')) {
    expect(paper.category).toBeTruthy();
    const category = paper.category!;
    if (categories.has(category)) continue;
    categories.add(category);
    await page.goto(paper.url);
    await test.step(category, async () => {
      for (const field of ['title', 'publication_date']) {
        await expect(
          page.locator('meta[name="citation_' + field + '"]').first()
        ).toHaveAttribute('content', /\S/);
      }
      const graph = JSON.parse(
        await page
          .locator('script[type="application/ld+json"]')
          .first()
          .innerText()
      )['@graph'];
      const article = graph.find((node: { '@type': string }) =>
        ['ScholarlyArticle', 'Book'].includes(node['@type'])
      );
      expect(article?.['@type']).toBe(
        category === 'books' ? 'Book' : 'ScholarlyArticle'
      );
      for (const [key, field] of Object.entries({
        books: 'publisher',
        journals: 'journal_title',
        conferences: 'conference_title',
      })) {
        if (category !== key) {
          await expect(
            page.locator(`meta[name="citation_${field}"]`)
          ).toHaveCount(0);
        }
      }
      if (article.publisher) {
        await expect(
          page.locator('meta[name="citation_publisher"]')
        ).toHaveAttribute('content', article.publisher.name);
      }
      const journal = page.locator('meta[name="citation_journal_title"]');
      if (
        article['@type'] === 'Book' ||
        (await page.locator('meta[name="citation_conference_title"]').count())
      ) {
        await expect(journal).toHaveCount(0);
        expect(article.isPartOf?.['@type']).not.toBe('Periodical');
      }
      if (await journal.count()) {
        expect(article.isPartOf?.name).toBe(
          await journal.getAttribute('content')
        );
      }
      const conference = page.locator('meta[name="citation_conference_title"]');
      if (await conference.count()) {
        expect(article.isPartOf?.name).toBe(
          await conference.getAttribute('content')
        );
      }
      const abstract = page.locator('#abstract + p');
      if (await abstract.count()) {
        expect(article.abstract).toBe(
          (await abstract.innerText()).replace(/\s+/g, ' ').trim()
        );
      }
      const names = await page
        .locator('meta[name="citation_author"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute('content'))
        );
      expect(
        article.author?.map((author: { name: string }) => author.name) ?? []
      ).toEqual(names);
      const doi = page.locator('meta[name="citation_doi"]');
      if (await doi.count()) {
        expect(article.identifier).toBe(
          doiUrl((await doi.getAttribute('content'))!)
        );
      }
      const pdf = page.locator('meta[name="citation_pdf_url"]');
      const button = page
        .getByRole('main')
        .getByRole('link', { name: 'PDF', exact: true });
      await expect(
        page.locator('meta[name="citation_publication_date"]')
      ).toHaveAttribute('content', /^\d{4}(?:\/\d{2}\/\d{2})?$/);
      const crumb = page.locator(
        'nav[aria-label="Breadcrumbs"] [aria-current="page"]'
      );
      if (await crumb.count())
        await expect(crumb).toHaveAttribute('itemprop', 'name');
      const href = (await button.count())
        ? await button.getAttribute('href')
        : null;
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute('href');
      if (!href || new URL('.', new URL(href, rawUrl)).href !== canonical)
        await expect(pdf).toHaveCount(0);
      if (await pdf.count()) {
        expect(await pdf.getAttribute('content')).toBe(
          new URL((await button.getAttribute('href'))!, rawUrl).href
        );
      }
    });
  }
  test.skip(!categories.size, 'No publications');
});

test('robots advertises the sitemap', async ({ request }) => {
  const response = await request.get(toUrl('/robots.txt'));
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain(
    new URL(toUrl('/sitemap-index.xml'), rawUrl).href
  );
});

for (const path of ['/rss.xml', '/feed.xml', '/sitemap-index.xml']) {
  test(path + ' is valid XML', async ({ page, request }) => {
    test.skip(
      !process.env.CI && path.includes('sitemap'),
      'Sitemaps are generated during build'
    );
    const res = await request.get(toUrl(path));
    expect(res.ok()).toBe(true);
    const { root, home } = await page.evaluate(
      (xml) => {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');

        return {
          root: doc.querySelector('parsererror')
            ? null
            : doc.documentElement.localName,
          home: doc.querySelector('channel > link')?.textContent,
        };
      },
      await res.text()
    );
    expect(root).toBe(path.includes('sitemap') ? 'sitemapindex' : 'rss');
    if (root === 'rss') expect(home).toBe(new URL(toUrl('/'), rawUrl).href);
  });
}

test('the sitemap lists canonical pages without their aliases', async ({
  page,
}) => {
  test.skip(!process.env.CI, 'Requires a production build');
  const urls = new Set<string>();
  for (const file of globSync('dist/sitemap-*.xml')) {
    const locations = await page.evaluate(
      (xml) =>
        Array.from(
          new DOMParser()
            .parseFromString(xml, 'application/xml')
            .querySelectorAll('url > loc'),
          (node) => node.textContent
        ),
      readFileSync(file, 'utf8')
    );
    for (const location of locations) urls.add(location);
  }
  expect(urls.size).toBeGreaterThan(0);
  for (const file of globSync('dist/**/index.html')) {
    const { canonical, noindex } = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');

        return {
          canonical: doc
            .querySelector('link[rel="canonical"]')
            ?.getAttribute('href'),
          noindex: !!doc.querySelector(
            'meta[name="robots"][content~="noindex"]'
          ),
        };
      },
      readFileSync(file, 'utf8')
    );
    if (!noindex && !canonical) continue;
    const url = new URL(toUrl(file.slice(5, -'index.html'.length)), rawUrl)
      .href;
    expect(urls.has(url), url).toBe(!noindex && url === canonical);
  }
});

test('built pages have no broken internal links or missing assets', async ({
  page,
  request,
}) => {
  test.skip(!process.env.CI, 'Requires a production build');
  const files = globSync('dist/**/*.html');
  expect(files.length).toBeGreaterThan(0);
  const targets = new Map<string, string>();
  const origin = new URL(rawUrl).origin;
  for (const file of files) {
    const path = toUrl(file.slice(5).replace(/index\.html$/, ''));
    const refs = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');

        return Array.from(
          doc.querySelectorAll(
            'a[href],link[href],img[src],script[src],source[src],video[src],audio[src],iframe[src]'
          ),
          (node) => node.getAttribute('href') ?? node.getAttribute('src') ?? ''
        );
      },
      readFileSync(file, 'utf8')
    );
    for (const ref of refs) {
      const link = new URL(ref, new URL(path, origin));
      if (link.origin === origin && link.protocol.startsWith('http'))
        targets.set(link.pathname, file);
    }
  }
  const broken: string[] = [];
  for (const [path, file] of targets) {
    const response = await request.get(path, { maxRedirects: 0 });
    if (response.status() >= 400)
      broken.push(file + ' -> ' + path + ' (' + response.status() + ')');
    await response.dispose();
  }
  expect(broken).toEqual([]);
});

test('academic metadata preserves text while inline markup stays safe', () => {
  const title = '**A** <span>study</span> &amp; [link](/test) $$E=mc^2$$';
  expect(toPlainText(title)).toBe('A study & link E=mc^2');
  expect(formatInline(title)).toContain('<strong>A</strong>');
  expect(formatInline(title)).toContain('class="katex');
  expect(
    formatInline('<img onerror="alert(1)">[bad](javascript&#58;alert)')
  ).toBe('bad');
});

test('media URLs respect the deployment path and MDX expressions', () => {
  const properties = { src: '/movie', poster: '/team/cover' };
  const source = { srcSet: 'data:image/png;base64,/AAA, /large 2x' };
  const expression = { value: 'dynamic' };
  const attributes = [
    { name: 'src', value: '/image' },
    { name: 'srcSet', value: expression },
  ];
  rehypeUrls({ base: '/team' })({
    type: 'root',
    children: [
      { type: 'element', tagName: 'video', properties },
      { type: 'element', tagName: 'source', properties: source },
      { type: 'mdxJsxFlowElement', name: 'img', attributes },
    ],
  });
  expect(properties).toEqual({ src: '/team/movie', poster: '/team/cover' });
  expect(source.srcSet).toBe('data:image/png;base64,/AAA, /team/large 2x');
  expect(attributes[0].value).toBe('/team/image');
  expect(attributes[1].value).toBe(expression);
});

test('frontmatter rejects empty titles and invalid resource links', () => {
  expect(contentTitle.safeParse('   ').success).toBe(false);
  for (const url of [
    '//host/path',
    'javascript:alert(1)',
    '/bad%',
    'https://',
    'file.pdf',
  ])
    expect(resourceUrl.safeParse(url).success, url).toBe(false);
  expect(resourceUrl.parse('/files/a.pdf')).toBe('/files/a.pdf');
  expect(resourceUrl.parse('HTTPS://host/path')).toBe('https://host/path');
});

test('permalinks allow nested Unicode paths and reject ambiguous routes', () => {
  expect(permalink.parse('/研究/%E8%AE%BA%E6%96%87/')).toBe('/研究/论文/');
  for (const path of [
    '',
    '/',
    'https://example.org',
    '//host',
    'a//b',
    'a/../b',
    './a',
    'a%2Fb',
    'a%5Cb',
    'a%23b',
    'a%3fb',
    '%2e%2e/x',
    'a?rev=1',
    'a#b',
    'a\\b',
    '%ff',
    '%',
    '%252f',
  ])
    expect(permalink.safeParse(path).success, path).toBe(false);
});

test('linked titles preserve formatting without creating nested anchors', () => {
  const title = '**[Study](/study)** and `code`';
  expect(formatInline(title, { links: false })).toBe(
    '<strong>Study</strong> and <code>code</code>'
  );
  expect(formatInline(title)).toContain('href="/study"');
});

test('a missing indexed route identifies the page at build time', () => {
  const paths = new Set(['/team/', '/team/研究/']);
  assertSearchPages(
    [{ url: '/team/' }, { url: '/team/%E7%A0%94%E7%A9%B6/' }],
    paths
  );
  expect(() => assertSearchPages([{ url: '/team/missing/' }], paths)).toThrow(
    '/team/missing/'
  );
});
