import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

import { siteConfig } from '@data/siteConfig';
import { toPlainText } from '@utils/inline';
import { getPublishedPosts } from '@utils/optional-content';
import { getPostUrl, getPublicationUrl, resolveUrl } from '@utils/url';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  const publications = await getCollection('publications');

  const postItems = posts.map((post) => ({
    title: toPlainText(post.data.title),
    pubDate: post.data.date,
    description: toPlainText(post.data.description),
    link: getPostUrl(post),
  }));

  const publicationItems = publications.map((pub) => ({
    title: toPlainText(pub.data.title),
    pubDate: pub.data.date,
    description: toPlainText(pub.data.description || pub.data.citation),
    link: getPublicationUrl(pub),
  }));

  const allItems = [...postItems, ...publicationItems].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  return rss({
    title: toPlainText(siteConfig.title),
    description: toPlainText(siteConfig.description),
    site: new URL(resolveUrl('/'), context.site ?? siteConfig.url),
    items: allItems.map(({ title, description, link }) => ({
      title,
      description,
      link,
    })),
    customData: `<language>${siteConfig.locale}</language>`,
  });
}
