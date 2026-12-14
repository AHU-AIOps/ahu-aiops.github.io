import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

import { siteConfig } from '@data/siteConfig';
import { toPlainText } from '@utils/inline';
import { getNews, newsUrl } from '@utils/news';
import { getPublishedPosts } from '@utils/optional-content';
import { getPostUrl, getPublicationUrl, resolveUrl } from '@utils/url';

export async function GET(context: APIContext) {
  const [posts, publications, news] = await Promise.all([
    getPublishedPosts(),
    getCollection('publications'),
    getNews(),
  ]);
  const site = new URL(resolveUrl('/'), context.site ?? siteConfig.url);

  const newsItems = news.map((entry) => ({
    title: toPlainText(entry.body) || 'News',
    date: entry.data.date,
    link: new URL(newsUrl(entry.id, news.length), site).href,
  }));

  const postItems = posts.map((post) => ({
    title: toPlainText(post.data.title),
    date: post.data.date.toISOString(),
    description: toPlainText(post.data.description),
    link: getPostUrl(post),
  }));

  const publicationItems = publications.map((pub) => ({
    title: toPlainText(pub.data.title),
    date: pub.data.publicationDate,
    description: toPlainText(pub.data.description || pub.data.citation),
    link: getPublicationUrl(pub),
  }));

  const allItems = [...newsItems, ...postItems, ...publicationItems].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  return rss({
    title: toPlainText(siteConfig.title),
    description: toPlainText(siteConfig.description),
    site,
    items: allItems.map(({ date, ...item }) => ({
      ...item,
      // RSS requires a calendar day. Never invent one for partial dates.
      pubDate: date.length >= 10 ? new Date(date) : undefined,
    })),
    customData: `<language>${siteConfig.locale}</language>`,
  });
}
