import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import { defineConfig, envField, svgoOptimizer } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import remarkMath from 'remark-math';

import { siteConfig } from '@data/siteConfig';
import { canonicalSitemap } from '@plugins/canonical-sitemap';
import { rehypeCallouts } from '@plugins/rehype-callouts';
import { rehypeTableWrapper } from '@plugins/rehype-table-wrapper';
import { rehypeUrls } from '@plugins/rehype-urls';
import { searchPages } from '@plugins/search-pages';

const rawUrl = process.env.ASTRO_URL || siteConfig.url;
const parsedUrl = rawUrl ? new URL(rawUrl) : undefined;

const site = parsedUrl ? parsedUrl.origin : undefined;
const base =
  parsedUrl && parsedUrl.pathname !== '/'
    ? parsedUrl.pathname.replace(/\/+$/, '')
    : undefined;

export default defineConfig({
  site,
  base,
  integrations: [mdx(), icon(), searchPages(base), ...canonicalSitemap(base)],
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  build: { inlineStylesheets: 'auto' },
  env: {
    schema: {
      ASTRO_URL: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },
  experimental: {
    svgOptimizer: svgoOptimizer({ multipass: true, floatPrecision: 2 }),
  },
  redirects: {
    '/about': `${base ?? ''}/`,
    '/resume': `${base ?? ''}/cv/`,
    '/guide': `${base ?? ''}/markdown/`,
    '/md': `${base ?? ''}/markdown/`,
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
      langAlias: { plotly: 'json', R: 'r' },
    },
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        [
          rehypeRaw,
          {
            passThrough: [
              'mdxjsEsm',
              'mdxFlowExpression',
              'mdxTextExpression',
              'mdxJsxFlowElement',
              'mdxJsxTextElement',
            ],
          },
        ],
        rehypeKatex,
        rehypeCallouts,
        [rehypeUrls, { base }],
        rehypeTableWrapper,
      ],
    }),
  },
  vite: { plugins: [tailwindcss()] },
});
