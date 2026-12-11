import { getOptionalCollection } from './optional-content';

export const recentNewsLimit = 5;

export async function getNews() {
  const entries = await getOptionalCollection('news');

  return entries.sort(
    (a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id)
  );
}
