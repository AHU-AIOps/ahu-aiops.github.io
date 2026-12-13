# AHU AIOps website

Use the [README](README.md) for the maintenance guides. Follow [CONTRIBUTING](CONTRIBUTING.md) for local setup and verification

## Content tasks

Read the relevant skill before editing

- [Add a publication](.agents/skills/aiops-add-publication/SKILL.md) for a new paper from a DOI, arXiv ID, BibTeX entry or publisher page
- [Maintain content](.agents/skills/aiops-content-operations/SKILL.md) for existing entries, pages, profiles and navigation

The [content guide](docs/CONTENT.md) maps each page to its source. Keep the homepage selection and the full publication list distinct

## Implementation

- Preserve the copyright and permission notices in [LICENSE](LICENSE)
- Use the collection URL helpers, `resolveUrl` and `resolveHtmlUrls` in [url.ts](src/utils/url.ts) so links work under a base path
- Check the [schemas](src/content.config.ts) when changing fields. Review search, feeds, metadata and generated images in `src/pages/` for affected consumers
- Markdown bodies use remark and rehype plugins. Titles and citations use [marked.ts](src/utils/marked.ts) separately
- Keep semantic HTML landmarks and use Tailwind v4 syntax such as `border-(--global-border-color)`
- Omit trailing periods on standalone lines, list items and table cells

## Commits and pull requests

Before every commit (including amendments) and when preparing a pull request, complete these steps:

1. Re-read [Commits and pull requests](CONTRIBUTING.md#commits-and-pull-requests) in CONTRIBUTING.md
2. Review the full diff for the proposed commit or pull request and check how the changes are grouped
3. Choose the type based on the primary outcome and verify the message or PR title against the documented conventions

If past commits or general conventions conflict with CONTRIBUTING.md, follow CONTRIBUTING.md

## Agent sessions

Astro may start a background server under an agent. Use `pnpm astro dev status`, `pnpm astro dev logs` and `pnpm astro dev stop` to manage it
