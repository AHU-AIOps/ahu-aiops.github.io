import { z } from 'astro/zod';

import { resourceUrl } from '@utils/content-fields';
import { normalizeDoi } from '@utils/publication';

const doiSchema = z
  .string()
  .transform(normalizeDoi)
  .pipe(
    z
      .string()
      .regex(/^10\.\d{4,9}\/\S+$/, 'Expected a DOI such as 10.1234/example')
  );

export const publicationLinks = z.object({
  doi: doiSchema.optional(),
  paper_url: z
    .union([
      doiSchema,
      resourceUrl.refine(
        (value) => !/^https?:\/\/(?:dx\.)?doi\.org(?:[/?#]|$)/i.test(value),
        'Invalid DOI link'
      ),
    ])
    .optional(),
  pdf_url: resourceUrl.optional(),
  slides_url: resourceUrl.optional(),
  code_url: resourceUrl.optional(),
});

/** Preserve DOI links from older entries without emitting a second badge */
export function resolvePublicationLinks({
  doi,
  paper_url,
}: z.output<typeof publicationLinks>) {
  if (!paper_url || !paper_url.startsWith('10.')) return { doi, paper_url };
  if (doi && doi.toLowerCase() !== paper_url.toLowerCase()) return undefined;

  return { doi: doi ?? paper_url, paper_url: undefined };
}
