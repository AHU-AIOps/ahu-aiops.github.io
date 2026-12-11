import type { CollectionEntry } from 'astro:content';
import { getCollection } from 'astro:content';

import type { OptionalCollection } from './optional-sources';
import { optionalSources } from './optional-sources';

export async function getOptionalCollection<K extends OptionalCollection>(
  name: K
): Promise<CollectionEntry<K>[]> {
  if (!optionalSources[name]) return [];

  return getCollection(name);
}

export async function getPublishedPosts() {
  const posts = await getOptionalCollection('blog');

  return posts.filter(({ data }) => !data.draft);
}
