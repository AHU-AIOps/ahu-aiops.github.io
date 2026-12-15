import type { DefaultTreeAdapterMap } from 'parse5';
import { parseFragment, serialize } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];

function text(node: Node): string {
  if ('value' in node) return node.value;

  return 'childNodes' in node ? node.childNodes.map(text).join('') : '';
}

// Work from the rendered slot so headings from Astro components count too.
export function buildToc(html: string) {
  const fragment = parseFragment(html);
  const headings: Element[] = [];
  const ids = new Set<string>();
  function visit(node: Node) {
    if ('tagName' in node) {
      const id = node.attrs.find((a) => a.name === 'id')?.value;
      if (id) ids.add(id);
      if (node.tagName === 'h2' || node.tagName === 'h3') headings.push(node);
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  }
  visit(fragment);
  if (headings.length < 2) return { html, entries: [] };
  const entries = headings.map((heading, index) => {
    const attrs = heading.attrs;
    let id = attrs.find((a) => a.name === 'id')?.value;
    if (!id) {
      let n = index;
      do id = 'heading-' + n++;
      while (ids.has(id));
      ids.add(id);
      attrs.push({ name: 'id', value: id });
    }
    heading.attrs = attrs.filter(
      (a) => a.name !== 'tabindex' && (a.name !== 'id' || a.value)
    );
    heading.attrs.push({ name: 'tabindex', value: '-1' });

    return {
      id,
      label: text(heading).replace(/#$/, '').trim(),
      nested: heading.tagName === 'h3',
    };
  });

  return { html: serialize(fragment), entries };
}
