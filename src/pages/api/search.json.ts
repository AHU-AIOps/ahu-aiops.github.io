import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import { parseInline } from '@utils/marked';
import { getNews, newsUrl } from '@utils/news';
import {
  getOptionalCollection,
  getPublishedPosts,
} from '@utils/optional-content';
import { publicationKeywords } from '@utils/publication';
import {
  getPortfolioUrl,
  getPostUrl,
  getPublicationUrl,
  getTalkUrl,
  getTeachingUrl,
  resolveUrl,
} from '@utils/url';

export const GET: APIRoute = async () => {
  const [
    posts,
    publications,
    talks,
    teaching,
    portfolio,
    pages,
    projects,
    news,
  ] = await Promise.all([
    getPublishedPosts(),
    getCollection('publications'),
    getOptionalCollection('talks'),
    getOptionalCollection('teaching'),
    getOptionalCollection('portfolio'),
    getCollection('pages'),
    getCollection('projects'),
    getNews(),
  ]);

  const searchData = [
    ...projects.map(({ id, data }) => ({
      title: parseInline(data.title, { links: false }),
      url: resolveUrl('/projects/') + '#' + encodeURIComponent(id),
      type: 'Project',
      description: parseInline(
        [data.funding, data.grant].filter(Boolean).join(' · '),
        { links: false }
      ),
      keywords: [data.role, data.startYear, data.endYear]
        .filter(Boolean)
        .join(' '),
    })),
    ...news.map((entry) => ({
      title: parseInline(entry.body?.trim() || 'News', { links: false }),
      url: newsUrl(entry.id, news.length),
      type: 'News',
      description: entry.data.date,
    })),
    ...posts.map((p) => ({
      title: parseInline(p.data.title, { links: false }),
      url: getPostUrl(p),
      type: 'Blog Post',
      date: p.data.date,
      description: parseInline(p.data.description, { links: false }),
    })),
    ...publications.map((p) => ({
      title: parseInline(p.data.title, { links: false }),
      url: getPublicationUrl(p),
      type: 'Publication',
      category: p.data.category,
      keywords: publicationKeywords(p.data),
      date: p.data.date.getUTCFullYear(),
      description: parseInline(p.data.description, { links: false }),
    })),
    ...talks.map((t) => ({
      title: parseInline(t.data.title, { links: false }),
      url: getTalkUrl(t),
      type: 'Talk',
      date: t.data.date,
      description: parseInline(t.data.description, { links: false }),
    })),
    ...teaching.map((t) => ({
      title: parseInline(t.data.title, { links: false }),
      url: getTeachingUrl(t),
      type: 'Teaching',
      description: parseInline(t.data.description, { links: false }),
    })),
    ...portfolio.map((p) => ({
      title: parseInline(p.data.title, { links: false }),
      url: getPortfolioUrl(p),
      type: 'Portfolio',
      description: parseInline(p.data.description, { links: false }),
    })),
    ...pages.map((p) => ({
      title: parseInline(p.data.title, { links: false }),
      url: resolveUrl(p.id === 'about' ? '/' : `/${p.id}/`),
      type: 'Page',
      description: parseInline(p.data.description, { links: false }),
    })),
    {
      title: 'Research Projects',
      url: resolveUrl('/projects/'),
      type: 'Page',
      description: '',
    },
    {
      title: 'Sitemap',
      url: resolveUrl('/sitemap/'),
      type: 'Page',
      description: 'Overview of all pages and collections',
    },
  ];

  return new Response(JSON.stringify(searchData), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
