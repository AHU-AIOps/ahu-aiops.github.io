import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import sharp from 'sharp';

import { siteConfig } from '@data/siteConfig';
import { resolveThemes } from '@data/themes';
import { formatDate } from '@utils/date';
import { toPlainText } from '@utils/inline';
import {
  getOptionalCollection,
  getPublishedPosts,
} from '@utils/optional-content';
import { buildCollectionPaths, getFileSlug } from '@utils/url';

interface OgItem {
  title: string;
  category?: string;
  date?: Date;
  venue?: string;
}

export async function getStaticPaths() {
  const [blog, publications, talks, teaching, portfolio, pages] =
    await Promise.all([
      getPublishedPosts(),
      getCollection('publications'),
      getOptionalCollection('talks'),
      getOptionalCollection('teaching'),
      getOptionalCollection('portfolio'),
      getCollection('pages'),
    ]);

  const items: { params: { slug: string }; props: { item: OgItem } }[] = [];

  const staticRoutes = [
    ['default', siteConfig.author.name],
    ['publications', 'Publications'],
    ['talks', 'Talks and Presentations'],
    ['teaching', 'Teaching'],
    ['portfolio', 'Portfolio'],
    ['projects', 'Research Projects'],
    ['news', 'News'],
    ['posts', 'Blog Posts'],
    ['sitemap', 'Sitemap'],
    ['404', 'Page Not Found'],
  ] as const;

  for (const [slug, title] of staticRoutes)
    items.push({ params: { slug }, props: { item: { title } } });

  for (const { slug, item: post } of buildCollectionPaths('posts', blog)) {
    items.push({
      params: { slug: `posts/${slug}` },
      props: {
        item: {
          title: post.data.title,
          category: 'Blog Post',
          date: post.data.date,
        },
      },
    });
  }

  for (const { slug, item: pub } of buildCollectionPaths(
    'publications',
    publications
  )) {
    items.push({
      params: { slug: `publications/${slug}` },
      props: {
        item: {
          title: pub.data.title,
          category: pub.data.venueShort,
          venue: String(pub.data.date.getUTCFullYear()),
        },
      },
    });
  }

  for (const { slug, item: talk } of buildCollectionPaths('talks', talks)) {
    items.push({
      params: { slug: `talks/${slug}` },
      props: {
        item: {
          title: talk.data.title,
          category: talk.data.type || 'Talk',
          date: talk.data.date,
          venue: talk.data.venue,
        },
      },
    });
  }

  for (const { slug, item: course } of buildCollectionPaths(
    'teaching',
    teaching
  )) {
    items.push({
      params: { slug: `teaching/${slug}` },
      props: {
        item: {
          title: course.data.title,
          category: course.data.type || 'Teaching',
          venue: course.data.venue,
        },
      },
    });
  }

  for (const { slug, item: project } of buildCollectionPaths(
    'portfolio',
    portfolio
  )) {
    items.push({
      params: { slug: `portfolio/${slug}` },
      props: {
        item: {
          title: project.data.title,
          category: 'Project',
          date: project.data.date,
          venue: project.data.venue,
        },
      },
    });
  }

  for (const page of pages) {
    const pageSlug = getFileSlug(page.id);
    if (pageSlug !== 'about') {
      items.push({
        params: { slug: pageSlug },
        props: { item: { title: page.data.title } },
      });
    }
  }

  return items;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      case '"':
        return '&quot;';
      default:
        return c;
    }
  });
}

// Let Pango measure and wrap the actual glyphs, including CJK fallback fonts.
async function renderText(
  value: string,
  color: string,
  width: number,
  height: number,
  maxSize: number
) {
  for (let size = maxSize; size >= 20; size -= 2) {
    const layer = await sharp({
      text: {
        text: `<span foreground="${color}">${escapeXml(value)}</span>`,
        font: `DejaVu Sans, Noto Sans CJK SC Bold ${size}`,
        width,
        wrap: 'word-char',
        spacing: 6,
        rgba: true,
      },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (layer.info.height <= height && layer.info.width <= width) return layer;
  }
  throw new Error(`Social preview text does not fit: ${value}`);
}

export const GET: APIRoute = async ({ props, params }) => {
  const item = (props as { item: OgItem }).item;
  const { light, dark } = resolveThemes(siteConfig.theme);
  const { author } = siteConfig;
  const label =
    [item.category, item.venue, item.date && formatDate(item.date)]
      .filter(Boolean)
      .join(' · ') ||
    author.employer ||
    siteConfig.shortTitle;
  const footer =
    params.slug === 'default' ? author.jobTitle || 'Research' : author.name;
  const [heading, title, byline, domain] = await Promise.all([
    renderText(label, dark.base, 1040, 72, 32),
    renderText(toPlainText(item.title), dark.text, 1040, 306, 72),
    renderText(footer, dark.text, 680, 54, 30),
    renderText(new URL(siteConfig.url).hostname, dark.textLight, 330, 54, 26),
  ]);

  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${dark.bg}"/>
      <stop offset="100%" stop-color="${dark.surface}"/>
    </linearGradient>
    <radialGradient id="glow-dark">
      <stop offset="0%" stop-color="${dark.base}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${dark.base}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-light">
      <stop offset="0%" stop-color="${light.base}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${light.base}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="brand-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${dark.base}"/>
      <stop offset="100%" stop-color="${light.base}"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bg-grad)"/>

  <rect x="0" y="0" width="1200" height="8" fill="url(#brand-grad)"/>

  <circle cx="1080" cy="120" r="380" fill="url(#glow-dark)"/>
  <circle cx="100" cy="530" r="310" fill="url(#glow-light)"/>

  <line x1="80" y1="480" x2="1120" y2="480" stroke="${dark.textLight}" stroke-opacity="0.25" stroke-width="1"/>
</svg>`;
  const png = await sharp(Buffer.from(svg))
    .composite([
      {
        input: heading.data,
        left: 80,
        top: 92 - Math.floor(heading.info.height / 2),
      },
      {
        input: title.data,
        left: 80,
        top: 304 - Math.floor(title.info.height / 2),
      },
      {
        input: byline.data,
        left: 80,
        top: 550 - Math.floor(byline.info.height / 2),
      },
      {
        input: domain.data,
        left: 1120 - domain.info.width,
        top: 550 - Math.floor(domain.info.height / 2),
      },
    ])
    .png()
    .toBuffer();

  return new Response(new Uint8Array(png), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
