import type { AuthorConfig } from '@data/siteConfig';
import { siteConfig } from '@data/siteConfig';
import type { PublicationAuthor } from '@utils/publication';
import { toPlainText } from '@utils/inline';
import { doiUrl } from '@utils/publication';
import { resolveExternalUrl, resolveUrl } from '@utils/url';

export type SchemaOrgNode = Record<string, unknown>;

export interface CitationMetadata {
  title?: string;
  authors?: PublicationAuthor[];
  doi?: string;
  publicationDate?: string;
  abstract?: string;
  keywords?: string[];
  language?: string;
  volume?: string;
  issue?: string;
  firstPage?: string;
  lastPage?: string;
  journalTitle?: string;
  conferenceTitle?: string;
  pdfUrl?: string;
  isBook: boolean;
  publisher?: string;
}

function resolveSchemaImage(
  siteBase: string,
  imageUrl?: string
): string | undefined {
  if (!imageUrl) return undefined;

  return imageUrl.startsWith('http')
    ? imageUrl
    : new URL(resolveUrl(imageUrl), siteBase).toString();
}

/**
 * Builds standard Person schema for the site author
 */
export function buildPersonSchema(
  siteBase: string,
  author: AuthorConfig = siteConfig.author,
  avatarUrl?: string
): SchemaOrgNode {
  const sameAsLinks: string[] = [];
  if (author.github)
    sameAsLinks.push(resolveExternalUrl(author.github, 'https://github.com/'));
  if (author.linkedin) {
    sameAsLinks.push(
      resolveExternalUrl(author.linkedin, 'https://www.linkedin.com/in/')
    );
  }
  if (author.orcid)
    sameAsLinks.push(resolveExternalUrl(author.orcid, 'https://orcid.org/'));
  if (author.googlescholar) {
    sameAsLinks.push(
      resolveExternalUrl(
        author.googlescholar,
        'https://scholar.google.com/citations?user='
      )
    );
  }
  if (author.arxiv)
    sameAsLinks.push(resolveExternalUrl(author.arxiv, 'https://arxiv.org/a/'));
  if (author.dblp)
    sameAsLinks.push(resolveExternalUrl(author.dblp, 'https://dblp.org/pid/'));
  if (author.researchgate) {
    sameAsLinks.push(
      resolveExternalUrl(
        author.researchgate,
        'https://www.researchgate.net/profile/'
      )
    );
  }
  if (author.semantic) {
    sameAsLinks.push(
      resolveExternalUrl(
        author.semantic,
        'https://www.semanticscholar.org/author/'
      )
    );
  }

  const siteUrl = new URL(resolveUrl('/'), siteBase).toString();

  return {
    '@type': 'Person',
    '@id': `${siteBase}#author`,
    name: author.publicationName || author.name,
    alternateName: author.alternateName,
    url: siteUrl,
    image: resolveSchemaImage(siteBase, avatarUrl),
    jobTitle: author.jobTitle,
    worksFor: author.employer
      ? {
          '@type': 'Organization',
          name: author.employer,
          url: author.employerUrl,
        }
      : undefined,
    description: toPlainText(author.bio) || undefined,
    sameAs: sameAsLinks.length > 0 ? sameAsLinks : undefined,
  };
}

/**
 * Builds WebSite schema
 */
export function buildWebSiteSchema(siteBase: string): SchemaOrgNode {
  const siteUrl = new URL(resolveUrl('/'), siteBase).toString();

  return {
    '@type': 'WebSite',
    '@id': `${siteBase}#website`,
    name: siteConfig.title,
    url: siteUrl,
    description: toPlainText(siteConfig.description),
    inLanguage: siteConfig.locale,
    publisher: { '@id': `${siteBase}#author` },
  };
}

/**
 * Builds ProfilePage schema for the homepage biography
 */
export function buildProfilePageSchema(
  canonicalUrl: string,
  siteBase: string,
  title: string,
  description?: string
): SchemaOrgNode {
  return {
    '@type': 'ProfilePage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: toPlainText(title),
    description: toPlainText(description || siteConfig.description),
    mainEntity: { '@id': `${siteBase}#author` },
    isPartOf: { '@id': `${siteBase}#website` },
  };
}

/**
 * Builds structured data for books and articles
 */
export function buildPublicationSchema(
  canonicalUrl: string,
  siteBase: string,
  citation: CitationMetadata,
  description?: string,
  imageUrl?: string
): SchemaOrgNode {
  return {
    '@type': citation.isBook ? 'Book' : 'ScholarlyArticle',
    '@id': `${canonicalUrl}#${citation.isBook ? 'book' : 'article'}`,
    headline: citation.isBook ? undefined : citation.title,
    name: citation.title,
    author: citation.authors?.length
      ? citation.authors.map((author) =>
          author['@type'] === 'Person' &&
          author.name === siteConfig.author.publicationName
            ? { ...author, '@id': siteBase + '#author' }
            : author
        )
      : undefined,
    abstract: citation.abstract,
    keywords: citation.keywords?.length ? citation.keywords : undefined,
    inLanguage: citation.language,
    identifier: citation.doi ? doiUrl(citation.doi) : undefined,
    datePublished: citation.publicationDate,
    pageStart: citation.firstPage,
    pageEnd: citation.lastPage,
    description,
    image: resolveSchemaImage(siteBase, imageUrl),
    url: canonicalUrl,
    publisher: citation.publisher
      ? { '@type': 'Organization', name: citation.publisher }
      : undefined,
    isPartOf: citation.journalTitle
      ? { '@type': 'Periodical', name: citation.journalTitle }
      : citation.conferenceTitle
        ? { '@type': 'CreativeWork', name: citation.conferenceTitle }
        : undefined,
    mainEntityOfPage: canonicalUrl,
  };
}

/**
 * Builds Course schema for teaching items
 */
export function buildCourseSchema(
  canonicalUrl: string,
  siteBase: string,
  title: string,
  description?: string,
  provider?: string,
  term?: string
): SchemaOrgNode {
  return {
    '@type': 'Course',
    '@id': `${canonicalUrl}#course`,
    name: toPlainText(title),
    description: toPlainText(description || title),
    url: canonicalUrl,
    provider: provider
      ? { '@type': 'EducationalOrganization', name: provider }
      : { '@id': `${siteBase}#author` },
    coursePrerequisites: term ? `Term: ${term}` : undefined,
    instructor: { '@id': `${siteBase}#author` },
  };
}

/**
 * Builds EducationEvent / Event schema for talks and tutorials
 */
export function buildEventSchema(
  canonicalUrl: string,
  siteBase: string,
  title: string,
  date?: string | Date,
  location?: string,
  description?: string
): SchemaOrgNode {
  const isoDate =
    date instanceof Date
      ? date.toISOString().split('T')[0]
      : typeof date === 'string'
        ? date
        : undefined;

  return {
    '@type': 'EducationEvent',
    '@id': `${canonicalUrl}#event`,
    name: toPlainText(title),
    description: toPlainText(description || title),
    startDate: isoDate,
    url: canonicalUrl,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: location ? { '@type': 'Place', name: location } : undefined,
    organizer: { '@id': `${siteBase}#author` },
  };
}

/**
 * Builds BlogPosting schema for blog posts
 */
export function buildBlogPostingSchema(
  canonicalUrl: string,
  siteBase: string,
  title: string,
  datePublished?: string | Date,
  dateModified?: string | Date,
  description?: string,
  imageUrl?: string
): SchemaOrgNode {
  const publishedIso =
    datePublished instanceof Date
      ? datePublished.toISOString()
      : typeof datePublished === 'string'
        ? datePublished
        : undefined;

  const modifiedIso =
    dateModified instanceof Date
      ? dateModified.toISOString()
      : typeof dateModified === 'string'
        ? dateModified
        : publishedIso;

  return {
    '@type': 'BlogPosting',
    '@id': `${canonicalUrl}#article`,
    headline: toPlainText(title),
    name: toPlainText(title),
    description: description ? toPlainText(description) : undefined,
    image: resolveSchemaImage(siteBase, imageUrl),
    datePublished: publishedIso,
    dateModified: modifiedIso,
    url: canonicalUrl,
    author: { '@id': `${siteBase}#author` },
    publisher: { '@id': `${siteBase}#author` },
    mainEntityOfPage: canonicalUrl,
  };
}

/**
 * Builds CreativeWork / SoftwareSourceCode schema for portfolio items
 */
export function buildCreativeWorkSchema(
  canonicalUrl: string,
  siteBase: string,
  title: string,
  description?: string,
  date?: string | Date,
  imageUrl?: string,
  codeUrl?: string
): SchemaOrgNode {
  const isoDate =
    date instanceof Date
      ? date.toISOString().split('T')[0]
      : typeof date === 'string'
        ? date
        : undefined;

  const type = codeUrl ? 'SoftwareSourceCode' : 'CreativeWork';

  return {
    '@type': type,
    '@id': `${canonicalUrl}#work`,
    name: toPlainText(title),
    description: description ? toPlainText(description) : undefined,
    dateCreated: isoDate,
    image: resolveSchemaImage(siteBase, imageUrl),
    url: canonicalUrl,
    codeRepository: codeUrl,
    creator: { '@id': `${siteBase}#author` },
  };
}
