import { formatInline } from '@utils/inline';
import { resolveHtmlUrls } from '@utils/url';

export function parseInline(
  text?: string | null,
  options?: { links?: boolean }
): string {
  return text ? resolveHtmlUrls(formatInline(text, options)) : '';
}
