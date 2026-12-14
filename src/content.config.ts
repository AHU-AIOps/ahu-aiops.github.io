import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

import { siteConfig } from '@data/siteConfig';
import type { OptionalCollection } from '@utils/optional-sources';
import { contentTitle, permalink, resourceUrl } from '@utils/content-fields';
import { optionalSources } from '@utils/optional-sources';
import { uniquePublicationTopics } from '@utils/publication';
import {
  publicationLinks,
  resolvePublicationLinks,
} from '@utils/publication-links';

const categoryKeys = Object.keys(siteConfig.publicationCategories);
if (categoryKeys.length === 0) {
  throw new Error(
    'siteConfig.publicationCategories must define at least one category'
  );
}

const categorySchema = z.enum(categoryKeys as [string, ...string[]]);

/** Normalizes a single string or array of strings into a trimmed string array */
const stringListSchema = z
  .union([z.array(z.string()), z.string()])
  .transform((val) => (Array.isArray(val) ? val : [val]))
  .transform((items) => items.map((item) => item.trim()).filter(Boolean))
  .default([]);

/** Core base schema for site content */
export const baseContentSchema = z.object({
  permalink: permalink.optional(),
  title: contentTitle,
  description: z.string().trim().optional(),
});

/** Extension for content collections requiring a publication or event date */
export const datedContentSchema = baseContentSchema.extend({
  date: z.coerce.date(),
});

/** Layout and presentation options positioned at the end of frontmatter */
export const layoutSchema = z.object({
  author_profile: z.boolean().default(true),
  toc: z.boolean().optional(),
  image: resourceUrl.optional(),
});

export const blogSchema = datedContentSchema
  .extend({
    modified: z.coerce.date().optional(),
    read_time: z.boolean().default(true),
    tags: stringListSchema,
    draft: z.boolean().default(false),
  })
  .extend(layoutSchema.shape);

const partialDate = z.union([
  z.string().regex(/^\d{4}(-(?:0[1-9]|1[0-2]))?$/),
  z.iso.date(),
  z.date().transform((date) => date.toISOString().slice(0, 10)),
]);

export const publicationSchema = baseContentSchema
  .extend({
    date: z.union([
      partialDate,
      z.number().int().min(1000).max(9999).transform(String),
    ]),
    language: z.string().trim().min(1).default('en'),
    category: categorySchema,
    topics: z.array(z.string()).default([]).transform(uniquePublicationTopics),
    authors: z.array(z.string().trim().min(1)).optional(),
    ...publicationLinks.shape,
    venue: z.string().trim().optional(),
    venueShort: z.string().trim().min(1),
    citation: z.string().trim().optional(),
    bibtex: z.string().trim().optional(),
  })
  .extend(layoutSchema.shape)
  .transform((data, ctx) => {
    const links = resolvePublicationLinks(data);
    if (!links) {
      ctx.addIssue({
        code: 'custom',
        path: ['paper_url'],
        message: 'paper_url and doi refer to different DOIs',
      });

      return z.NEVER;
    }

    return {
      ...data,
      ...links,
      publicationDate: data.date,
      date: new Date(data.date),
    };
  });

export const talkSchema = datedContentSchema
  .extend({
    type: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    slides_url: resourceUrl.optional(),
  })
  .extend(layoutSchema.shape);

export const teachingSchema = baseContentSchema
  .extend({
    year: z.coerce.number().int(),
    semester: z.enum(['Autumn', 'Fall', 'Spring', 'Summer', 'Winter']),
    type: z.string().trim().optional(),
    venue: z.string().trim().optional(),
  })
  .extend(layoutSchema.shape);

export const portfolioSchema = datedContentSchema
  .extend({
    timeline: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    pdf_url: resourceUrl.optional(),
    slides_url: resourceUrl.optional(),
    code_url: resourceUrl.optional(),
  })
  .extend(layoutSchema.shape);

export const pageSchema = z
  .object({ title: contentTitle, description: z.string().trim().optional() })
  .extend(layoutSchema.shape);

// Optional collections may have no source directory on a fresh checkout.
function optionalContent(name: OptionalCollection) {
  const source = optionalSources[name];

  return source ? glob(source) : async () => [];
}

const blog = defineCollection({
  loader: optionalContent('blog'),
  schema: blogSchema,
});

const publications = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/publications',
  }),
  schema: publicationSchema,
});

const talks = defineCollection({
  loader: optionalContent('talks'),
  schema: talkSchema,
});

const teaching = defineCollection({
  loader: optionalContent('teaching'),
  schema: teachingSchema,
});

const portfolio = defineCollection({
  loader: optionalContent('portfolio'),
  schema: portfolioSchema,
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: pageSchema,
});

const news = defineCollection({
  loader: optionalContent('news'),
  schema: z.object({ date: partialDate }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().trim().min(1),
    startYear: z.number().int(),
    endYear: z.number().int().optional(),
    funding: z.string().trim().min(1),
    role: z.string().trim().min(1).optional(),
    grant: z.string().trim().min(1).optional(),
  }),
});

export const collections = {
  projects,
  news,
  blog,
  publications,
  talks,
  teaching,
  portfolio,
  pages,
};
