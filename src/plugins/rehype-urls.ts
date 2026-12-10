interface HastNode {
  type: string;
  tagName?: string;
  name?: string;
  attributes?: { name?: string; value?: unknown }[];
  properties?: Record<string, unknown>;
  children?: HastNode[];
  value?: string;
}

const media: Record<string, string[]> = {
  a: ['href'],
  img: ['src', 'srcSet'],
  source: ['src', 'srcSet'],
  video: ['src', 'poster'],
  audio: ['src'],
  iframe: ['src'],
};

export function rehypeUrls({ base = '' }: { base?: string } = {}) {
  function prefix(url: string) {
    const path = url.split(/[?#]/, 1)[0];
    if (
      !base ||
      !url.startsWith('/') ||
      url.startsWith('//') ||
      path === base ||
      path.startsWith(`${base}/`)
    )
      return url;

    return base + url;
  }

  function rewrite(key: string, value: string) {
    // A data URL can contain commas. Only rewrite root-relative candidates.
    return key.toLowerCase() === 'srcset'
      ? value.replace(
          /(^|,)(\s*)(\S*[^,\s])(?=\s|,|$)/g,
          (_, separator, space, url) => separator + space + prefix(url)
        )
      : prefix(value);
  }

  return (tree: HastNode) => {
    function visit(node: HastNode) {
      const tag = node.tagName ?? node.name ?? '';
      const keys = Object.hasOwn(media, tag) ? media[tag] : [];
      for (const key of keys) {
        const value = node.properties?.[key];
        if (node.properties && typeof value === 'string')
          node.properties[key] = rewrite(key, value);
      }
      // MDX represents literal JSX attributes separately. Leave expressions untouched.
      for (const attr of node.attributes ?? []) {
        const key = keys.find(
          (k) => k.toLowerCase() === attr.name?.toLowerCase()
        );
        if (key && typeof attr.value === 'string')
          attr.value = rewrite(key, attr.value);
      }

      if (node.type === 'element' && tag === 'a' && node.properties?.href) {
        const href = String(node.properties.href);
        if (/^(https?:)?\/\//i.test(href)) {
          node.properties.target = '_blank';

          if (!node.children) node.children = [];

          const hasSrCue = node.children.some(
            (child) =>
              child.type === 'element' &&
              child.tagName === 'span' &&
              Array.isArray(child.properties?.className) &&
              child.properties?.className.includes('sr-only')
          );

          if (!hasSrCue) {
            node.children.push({
              type: 'element',
              tagName: 'span',
              properties: { className: ['sr-only'] },
              children: [{ type: 'text', value: ' (opens in a new tab)' }],
            });
          }
        }
      }

      node.children?.forEach(visit);
    }

    visit(tree);
  };
}
