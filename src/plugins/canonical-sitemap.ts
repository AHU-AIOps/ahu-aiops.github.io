import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';
import sitemap from '@astrojs/sitemap';

// Use the rendered canonical URL so the sitemap follows the same permalink
// rules as the pages, including aliases outside the publications collection.
export function canonicalSitemap(base = ''): AstroIntegration[] {
  const aliases = new Set<string>();

  return [
    {
      name: 'canonical-pages',
      hooks: {
        'astro:build:done': ({ dir }) => {
          aliases.clear();
          for (const file of globSync('**/index.html', { cwd: dir })) {
            const html = readFileSync(join(fileURLToPath(dir), file), 'utf8');
            const href = html.match(
              /<link rel="canonical" href="([^"]+)"/
            )?.[1];
            if (!href) continue;
            const path =
              base +
              '/' +
              file.replaceAll('\\', '/').slice(0, -'index.html'.length);
            if (decodeURI(new URL(href).pathname) !== path) aliases.add(path);
          }
        },
      },
    },
    sitemap({
      filter: (url) => !aliases.has(decodeURI(new URL(url).pathname)),
    }),
  ];
}
