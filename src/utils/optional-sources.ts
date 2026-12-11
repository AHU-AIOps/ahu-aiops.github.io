import { globSync } from 'node:fs';

function source(name: string) {
  const base = `./src/content/${name}`;
  const pattern = '**/*.{md,mdx}';

  return globSync(pattern, { cwd: base }).length
    ? { pattern, base }
    : undefined;
}

export const optionalSources = {
  blog: source('blog'),
  news: source('news'),
  portfolio: source('portfolio'),
  talks: source('talks'),
  teaching: source('teaching'),
};

export type OptionalCollection = keyof typeof optionalSources;
