import type { Token } from 'marked';
import { decodeHTML, escapeAttribute, escapeText } from 'entities';
import katex from 'katex';
import { Marked } from 'marked';
import markedKatex from 'marked-katex-extension';

const parser = new Marked(markedKatex({ nonStandard: true }));

function safeLink(value: string): boolean {
  if (/[\\\p{Cc}]/u.test(value)) return false;
  try {
    const url = new URL(value, 'https://example.invalid/');

    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol);
  } catch {
    return false;
  }
}

// Only emit markup we construct ourselves. Never pass raw HTML from frontmatter through.
function render(tokens: Token[], plain: boolean, links = true): string {
  return tokens
    .map((token): string => {
      const text = 'text' in token ? token.text : '';
      switch (token.type) {
        case 'html':
          return '';
        case 'br':
          return plain ? ' ' : '<br>';
        case 'inlineKatex':
          return plain
            ? text
            : katex.renderToString(text, { trust: false, throwOnError: false });
        case 'codespan':
          return plain ? text : `<code>${escapeText(text)}</code>`;
        case 'strong':
        case 'em':
        case 'del': {
          const inner = render(token.tokens ?? [], plain, links);

          return plain ? inner : `<${token.type}>${inner}</${token.type}>`;
        }
        case 'link': {
          const label = render(token.tokens ?? [], plain, links);
          const href = decodeHTML(token.href).trim();
          if (plain || !links || !safeLink(href)) return label;
          const external = /^(https?:)?\/\//i.test(href);
          const title = token.title
            ? ` title="${escapeAttribute(token.title)}"`
            : '';
          const attrs = external ? ' target="_blank" rel="noopener"' : '';
          const cue = external
            ? '<span class="sr-only"> (opens in a new tab)</span>'
            : '';

          return `<a href="${escapeAttribute(href)}"${title}${attrs}>${label}${cue}</a>`;
        }
        default: {
          const value = decodeHTML(text);

          return plain ? value : escapeText(value);
        }
      }
    })
    .join('');
}

export function formatInline(text: string, { links = true } = {}): string {
  return render(parser.Lexer.lexInline(text, parser.defaults), false, links);
}

export function toPlainText(text?: string): string {
  if (!text) return '';

  return render(parser.Lexer.lexInline(text, parser.defaults), true)
    .replace(/\s+/g, ' ')
    .trim();
}
