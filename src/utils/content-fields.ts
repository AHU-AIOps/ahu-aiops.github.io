import { z } from 'astro/zod';

export const contentTitle = z.string().trim().min(1);

export const permalink = z
  .string()
  .trim()
  .transform((value, ctx) => {
    // Store decoded paths so encoded aliases participate in route conflict checks.
    let path = '';
    try {
      if (!/%(?:2f|5c)/i.test(value)) path = decodeURIComponent(value);
    } catch {
      // Report invalid UTF-8 and incomplete escapes as frontmatter errors.
    }
    if (
      !path ||
      path === '/' ||
      path.includes('//') ||
      /[\s\\?#%:\p{Cc}]/u.test(path) ||
      path.split('/').some((part) => part === '.' || part === '..')
    ) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Expected a local permalink without a scheme, query, fragment, whitespace, empty or dot segments',
      });

      return z.NEVER;
    }

    return path;
  });

export const resourceUrl = z
  .string()
  .trim()
  .refine((value) => {
    if (!value || /[\s\\]|%(?![\da-f]{2})/i.test(value)) return false;
    if (value.startsWith('/')) return !value.startsWith('//');

    return /^https?:\/\/[^/]/i.test(value) && URL.canParse(value);
  }, 'Expected an HTTP(S) URL or a site path starting with /')
  .transform((value) =>
    value.replace(/^https?:/i, (scheme) => scheme.toLowerCase())
  );
