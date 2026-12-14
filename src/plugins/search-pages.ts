import { globSync, readFileSync } from 'node:fs';

import type { AstroIntegration } from 'astro';

export function assertSearchPages(
  entries: { url: string }[],
  paths: Set<string>
) {
  const missing = entries
    .filter(({ url }) => !paths.has(decodeURI(url.split('#')[0])))
    .map(({ url }) => url);
  if (missing.length) {
    throw new Error(
      'Search index points to missing pages: ' +
        missing.join(', ') +
        '. Check permalinks and add corresponding routes in src/pages for static content.'
    );
  }
}

export function searchPages(base = ''): AstroIntegration {
  return {
    name: 'search-pages',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const entries = JSON.parse(
          readFileSync(new URL('api/search.json', dir), 'utf8')
        );
        const paths = new Set(
          globSync('**/index.html', { cwd: dir }).map(
            (file) =>
              base +
              '/' +
              file.replaceAll('\\', '/').slice(0, -'index.html'.length)
          )
        );
        assertSearchPages(entries, paths);
      },
    },
  };
}
