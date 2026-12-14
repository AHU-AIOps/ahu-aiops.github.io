/** Accept bare identifiers and DOI resolver links, including legacy paper_url values */
export function normalizeDoi(value: string): string {
  const trimmed = value.trim();
  const prefix = /^https?:\/\/(?:dx\.)?doi\.org\//i;
  if (!prefix.test(trimmed)) return trimmed.replace(/^doi:\s*/i, '');

  try {
    return decodeURIComponent(trimmed.replace(prefix, '').split(/[?#]/)[0]);
  } catch {
    return '';
  }
}

export function doiUrl(doi: string): string {
  return 'https://doi.org/' + doi.split('/').map(encodeURIComponent).join('/');
}

/** Extract simple citation fields from one BibTeX entry. Keep article IDs out of page ranges. */
export function citationDetails(bibtex = '') {
  const fields = Object.fromEntries(
    Array.from(
      bibtex.matchAll(
        /(?:^|,)\s*(volume|number|pages)\s*=\s*(?:\{([^{}]+)\}|"([^"]+)"|(\d+))/gi
      ),
      ([, key, braced, quoted, numeric]) => [
        key.toLowerCase(),
        (braced ?? quoted ?? numeric).trim(),
      ]
    )
  );
  const range = fields.pages?.match(/^(\d+)\s*(?:--?|–)\s*(\d+)$/);

  return {
    volume: fields.volume,
    issue: fields.number,
    firstPage: range?.[1],
    lastPage: range?.[2],
  };
}

export type PublicationAuthor = {
  '@type': 'Person' | 'Organization';
  name: string;
};

/**
 * Prefer explicit names, otherwise read a BibTeX entry's `author` field
 */
export function publicationAuthors({
  authors,
  bibtex,
}: {
  authors?: string[];
  bibtex?: string;
}): PublicationAuthor[] {
  if (authors?.length)
    return authors.map((name) => ({ '@type': 'Person', name }));
  const start = bibtex?.match(/\bauthor\s*=\s*[{"]/i);
  if (!bibtex || start?.index === undefined) return [];

  const quoted = start[0].endsWith('"');
  const names: PublicationAuthor[] = [];
  const source = bibtex;
  let groups = 0;
  let depth = 0;
  let from = start.index + start[0].length;
  const separator = /\s+and\s+/iy;
  function addName(end: number) {
    const raw = source.slice(from, end).trim();
    const name = raw.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    // A single outer brace group denotes a literal (corporate) author.
    const literal = raw.startsWith('{') && raw.endsWith('}') && groups === 1;
    if (name)
      names.push({ '@type': literal ? 'Organization' : 'Person', name });
  }

  for (let i = from; i < bibtex.length; i++) {
    const ch = bibtex[i];
    if (ch === '\\') {
      i++;
      continue;
    }
    if (!depth && ch === (quoted ? '"' : '}')) {
      addName(i);

      return names;
    }
    if (ch === '{') {
      if (!depth) groups++;
      depth++;
    } else if (ch === '}') depth--;
    if (depth < 0) return [];
    if (depth || !/\s/.test(ch)) continue;
    separator.lastIndex = i;
    if (separator.test(bibtex)) {
      addName(i);
      groups = 0;
      from = separator.lastIndex;
      i = from - 1;
    }
  }

  return [];
}

/** Preserve the first spelling and order for display, including acronym casing. */
export function uniquePublicationTopics(topics: string[]): string[] {
  const labels = new Map<string, string>();
  for (const topic of topics) {
    const label = topic.trim().replace(/\s+/g, ' ');
    const key = label.toLowerCase();
    if (label && !labels.has(key)) labels.set(key, label);
  }

  return [...labels.values()];
}

export function topicSlug(topic: string): string {
  // Reserve plain hyphens for spaces so distinct labels keep distinct URLs.
  return topic
    .toLowerCase()
    .replaceAll('~', '~~')
    .replaceAll('-', '~h')
    .replaceAll(' ', '-');
}

export function publicationKeywords(data: {
  authors?: string[];
  bibtex?: string;
  doi?: string;
  venue?: string;
  venueShort: string;
  date: Date;
  topics: string[];
}) {
  return [
    ...publicationAuthors(data).map(({ name }) => name),
    data.doi,
    data.venue,
    data.venueShort,
    data.date.getUTCFullYear(),
    ...data.topics,
  ]
    .filter(Boolean)
    .join(' ');
}

export function assertUniqueDois(
  entries: { id: string; filePath?: string; data: { doi?: string } }[]
) {
  const sources = new Map<string, string>();
  for (const { id, filePath, data } of entries) {
    if (!data.doi) continue;
    const key = normalizeDoi(data.doi).toLowerCase();
    const previous = sources.get(key);
    const source = filePath ?? id;
    if (previous) {
      throw new Error(
        `Duplicate DOI "${key}" in "${previous}" and "${source}"`
      );
    }
    sources.set(key, source);
  }
}

/** Use the configured category, even when the BibTeX entry type disagrees */
export function publicationVenue(category: string, venue?: string) {
  return {
    isBook: category === 'books',
    publisher: category === 'books' ? venue : undefined,
    journalTitle: category === 'journals' ? venue : undefined,
    conferenceTitle: category === 'conferences' ? venue : undefined,
  };
}
