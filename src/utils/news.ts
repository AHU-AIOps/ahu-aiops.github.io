import { getOptionalCollection } from './optional-content';
import { resolveUrl } from './url';

export const recentNewsLimit = 5;

export async function getNews() {
  const entries = await getOptionalCollection('news');

  return entries.sort(
    (a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id)
  );
}

export function newsUrl(id: string, count: number) {
  return (
    resolveUrl(count > recentNewsLimit ? '/news/' : '/') +
    '#news-' +
    encodeURIComponent(id)
  );
}
