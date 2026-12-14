# Site configuration

## Titles and author profile

Edit [siteConfig.ts](../src/data/siteConfig.ts). The `SiteConfig` and `AuthorConfig` interfaces list all supported fields

| Field                                              | Where it appears                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------- |
| `title`                                            | Homepage browser title and site name in social metadata                |
| `shortTitle`, `titleSeparator`                     | Inner page titles such as `Publications \| Hui Dou`                    |
| `description`, `locale`                            | Site description and language                                          |
| `author.name`                                      | Bilingual name in the masthead and sidebar                             |
| `author.publicationName`                           | English name highlighted in publication bylines and used in the footer |
| `author.avatar`                                    | Portrait under `public/images/`, referenced as `/images/hui-dou.jpg`   |
| `author.jobTitle`, `author.bio`, `author.location` | Position, optional biography and location in the sidebar               |
| `author.employer`, `author.employerUrl`            | Affiliation and optional link to the institution                       |
| `author.website`                                   | Separate faculty profile link                                          |
| `author.email`                                     | Sidebar email address                                                  |
| `author.googlescholar`, `author.orcid`             | Researcher profile identifiers                                         |
| `author.githubOrganization`                        | GitHub organization linked from the sidebar                            |

When the email address changes, update both `author.email` and the [Contact page](../src/content/pages/contact.md)

## Navigation and appearance

[Navigation](../src/data/navigation.ts) defines the menu items and their order. The name in the header links to the homepage. Use site-relative paths with a leading slash. Adding a menu item requires an existing route. See the [content guide](CONTENT.md) for page sources and collection routing

- `breadcrumbs` controls breadcrumb navigation
- `theme.light` and `theme.dark` select presets from [themes.ts](../src/data/themes.ts). The `theme.picker` option controls the preset picker
- `author.alternateName` supplies the alternate name in structured data. The primary name uses `author.publicationName` when available
- `publicationCategories` defines the category keys and labels. Update affected publication entries before removing a key
- Place the source logo in `public/favicon.svg` or `public/favicon.png`, then run `pnpm generate:favicons`. When both exist, the generator uses the SVG. SVG rendering prefers the optional `resvg` CLI and falls back to `sharp`. PNG sources use `sharp`. Review the generated PNG and ICO files

## Site URL and redirects

[Astro configuration](../astro.config.ts) reads `ASTRO_URL` first and falls back to `siteConfig.url`, currently `https://aituning.cn`. The [deployment workflow](../.github/workflows/ci.yml) uses the Pages base URL for production. When switching domains, update the Pages settings and the fallback URL together

The URL origin becomes Astro’s `site`. A non-root pathname becomes `base`. Use the [URL helpers](../src/utils/url.ts) in components and keep deployment prefixes out of content links. To verify a subpath locally, use the same URL for the build and tests

```sh
ASTRO_URL=https://aituning.cn/preview pnpm build
ASTRO_URL=https://aituning.cn/preview CI=1 pnpm test
```

Run `pnpm build` again without the override before previewing the root deployment. The only configured redirect is `/about` to the homepage

## Footer and credits

The [footer](../src/components/Footer.astro) shows the copyright name, UTC build date, RSS, Sitemap and Site Information. The name falls back from `author.publicationName` to `author.name` and then `title`. The [RSS feed](../src/pages/rss.xml.ts) includes news, publications and published blog posts. Items include a publication date only when the exact day is known

Maintain public credits on the [Site Information page](../src/content/pages/terms.md). Keep the [README credits](../README.md#credits) and the copyright and permission notices in [LICENSE](../LICENSE)

## Social previews

The build generates 1200 × 630 PNGs from page titles and the author profile. On Debian or Ubuntu, install `fonts-dejavu-core` and `fonts-noto-cjk` before building to render both English and Chinese as in CI. Check `dist/og/` after changing titles or fonts.
