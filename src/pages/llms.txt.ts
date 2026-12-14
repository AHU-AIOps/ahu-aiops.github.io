import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import { navigation } from '@data/navigation';
import { siteConfig } from '@data/siteConfig';
import { formatYear, sortByDateDesc, sortTeaching } from '@utils/date';
import {
  getOptionalCollection,
  getPublishedPosts,
} from '@utils/optional-content';
import {
  getPortfolioUrl,
  getPostUrl,
  getPublicationUrl,
  getTalkUrl,
  getTeachingUrl,
  resolveExternalUrl,
  resolveUrl,
} from '@utils/url';

// Default descriptive summaries for standard navigation sections
const navDescriptions: Record<string, string> = {
  '/': 'Homepage, research bio, and academic overview',
  '/publications/': 'Selected journal articles and conference papers',
  '/talks/': 'Invited talks, conference presentations, and academic workshops',
  '/teaching/': 'University courses, syllabus outlines, and teaching materials',
  '/portfolio/': 'Open-source software projects, datasets, and research tools',
  '/posts/': 'Academic blog posts, research notes, and announcements',
  '/projects/': 'Research projects, grants and industry collaborations',
  '/students/': 'Master’s programs, research training and alumni careers',
  '/contact/': 'Email, office location and mailing address',
};

const github = siteConfig.author.githubOrganization ?? siteConfig.author.github;

export const GET: APIRoute = async ({ site }) => {
  const origin = site ? site.origin : siteConfig.url.replace(/\/+$/, '');

  const lines: string[] = [
    `# ${siteConfig.title}`,
    '',
    `> ${siteConfig.description}`,
    '',
    `Author: ${siteConfig.author.name}`,
  ];

  if (siteConfig.author.jobTitle)
    lines.push(`Position: ${siteConfig.author.jobTitle}`);
  if (siteConfig.author.bio) lines.push(`Bio: ${siteConfig.author.bio}`);

  if (siteConfig.author.location)
    lines.push(`Location: ${siteConfig.author.location}`);

  if (siteConfig.author.employer)
    lines.push(`Affiliation: ${siteConfig.author.employer}`);

  lines.push('', '## Core Pages', '');
  lines.push(`- [Home](${origin}${resolveUrl('/')}): ${navDescriptions['/']}`);

  for (const item of navigation) {
    if (item.url === '/' || item.url === '') continue;
    const desc = navDescriptions[item.url] || `${item.title} section`;
    lines.push(
      `- [${item.title}](${new URL(resolveUrl(item.url), origin).href}): ${desc}`
    );
  }

  const publications = await getCollection('publications');
  if (publications.length > 0) {
    lines.push('', '## Publications', '');
    const sorted = sortByDateDesc(publications);
    for (const pub of sorted) {
      const url = `${origin}${getPublicationUrl(pub)}`;
      const year = formatYear(pub.data.date);
      const venue = pub.data.venue ? `${pub.data.venue}, ` : '';
      lines.push(`- [${pub.data.title}](${url}): ${venue}${year}`);
    }
  }

  const talks = await getOptionalCollection('talks');
  if (talks.length > 0) {
    lines.push('', '## Talks & Presentations', '');
    const sorted = sortByDateDesc(talks);
    for (const talk of sorted) {
      const url = `${origin}${getTalkUrl(talk)}`;
      const year = formatYear(talk.data.date);
      const venue = talk.data.venue ? `${talk.data.venue}, ` : '';
      lines.push(`- [${talk.data.title}](${url}): ${venue}${year}`);
    }
  }

  const teaching = await getOptionalCollection('teaching');
  if (teaching.length > 0) {
    lines.push('', '## Teaching & Courses', '');
    const sorted = sortTeaching(teaching);
    for (const course of sorted) {
      const url = `${origin}${getTeachingUrl(course)}`;
      const type = course.data.type ? `${course.data.type}, ` : '';
      const venue = course.data.venue || '';
      lines.push(`- [${course.data.title}](${url}): ${type}${venue}`);
    }
  }

  const portfolio = await getOptionalCollection('portfolio');
  if (portfolio.length > 0) {
    lines.push('', '## Portfolio & Projects', '');
    const sorted = sortByDateDesc(portfolio);
    for (const project of sorted) {
      const url = `${origin}${getPortfolioUrl(project)}`;
      const desc = project.data.description || '';
      lines.push(`- [${project.data.title}](${url}): ${desc}`);
    }
  }

  const posts = await getPublishedPosts();
  if (posts.length > 0) {
    lines.push('', '## Blog Posts', '');
    const sorted = sortByDateDesc(posts);
    for (const post of sorted) {
      const url = `${origin}${getPostUrl(post)}`;
      const year = formatYear(post.data.date);
      lines.push(`- [${post.data.title}](${url}): Published ${year}`);
    }
  }

  // Optional section per llmstxt.org specification
  lines.push('', '## Optional', '');
  lines.push(
    `- [Sitemap](${origin}${resolveUrl('/sitemap/')}): Full site index`
  );
  lines.push(
    `- [RSS Feed](${origin}${resolveUrl('/rss.xml')}): News, publications and blog posts`
  );

  if (siteConfig.author.googlescholar) {
    lines.push(
      `- [Google Scholar](${resolveExternalUrl(
        siteConfig.author.googlescholar,
        'https://scholar.google.com/citations?user='
      )}): Author citation index`
    );
  }
  if (siteConfig.author.orcid) {
    lines.push(
      `- [ORCID](${resolveExternalUrl(
        siteConfig.author.orcid,
        'https://orcid.org/'
      )}): Verified author identity record`
    );
  }
  if (github) {
    lines.push(
      `- [GitHub](${resolveExternalUrl(
        github,
        'https://github.com/'
      )}): Open-source repositories and code`
    );
  }
  if (siteConfig.author.linkedin) {
    lines.push(
      `- [LinkedIn](${resolveExternalUrl(
        siteConfig.author.linkedin,
        'https://www.linkedin.com/in/'
      )}): Professional academic profile`
    );
  }

  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
