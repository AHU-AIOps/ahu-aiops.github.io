# Updating website content

For text changes, edit the body of a file. The settings between the two `---` lines at the top are called frontmatter. Keep the filename when updating an existing entry so links to it keep working

## Edit an existing page

| Route        | Source                                          | What to edit                                                                     |
| ------------ | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| `/`          | [about.mdx](../src/content/pages/about.mdx)     | Biography, interests, recruitment, manually selected papers and academic service |
| `/students/` | [students.md](../src/content/pages/students.md) | Programs, training, honors and alumni careers                                    |
| `/contact/`  | [contact.md](../src/content/pages/contact.md)   | Contact details and office location                                              |
| `/terms/`    | [terms.md](../src/content/pages/terms.md)       | Site information and credits                                                     |

Use graduation years for alumni, with English and Chinese names for graduates and employers. Keep the introduction independent of the number of rows

### Academic service

Edit `AcademicService` in [about.mdx](../src/content/pages/about.mdx). Each group has a `title` and an `entries` array. Groups appear in order and empty groups are hidden

- For appointments, give each entry a `role` and optionally an `organization`, its `url`, a `period` and a list of `items`
- For a short list grouped by year or category, set `layout: 'compact'` on the group. Each entry takes a `label` and `items`. The label sits above the items on small screens
- In either layout, each item can be plain text or an object with `title` and `url`

## News

Add one Markdown file per announcement in [news/](../src/content/news/). Use a quoted `date` in the frontmatter (`'YYYY'`, `'YYYY-MM'` or `'YYYY-MM-DD'`) and write the announcement in the body. Link to a publication detail page or an official award announcement using Markdown. Use the date the event occurred, at the precision known

Site search links directly to announcements and individual projects. Search for a project by title, funding source or grant number.

The homepage shows the five latest entries, newest first. Starting with the sixth entry, it also links to the year-grouped archive at `/news/`. Restart the development server after adding the first entry

## Research projects

Add one Markdown file per grant in [projects/](../src/content/projects/), with `title`, `startYear` and `funding` in its frontmatter. Keep the filename stable to preserve links to its section on the Projects page. Set `endYear`, `role` and `grant` per entry when known. The page sorts projects by start year, newest first.

## Publications

Add one Markdown file per paper in [publications/](../src/content/publications/). The publication list updates automatically

### Summaries and abstracts

- Write a one-sentence summary in `description` for the publication list, search results, page metadata and RSS
- Use one paragraph for the abstract so the page can reuse it in structured data. For a non-English paper set the `language` field to its language code (e.g. `zh`)
- Copy the published abstract under `## Abstract` in the Markdown body. Check the title, authors and DOI against the publisher page or final PDF. Preserve the wording and correct only extraction artifacts such as broken lines, split words and ligatures
- Set `toc: false` when the abstract is the only section. If the abstract is unavailable, leave the body empty and the detail page will display `description`

### Selected publications on the homepage

Edit the `ids` array in `SelectedPublications` in [about.mdx](../src/content/pages/about.mdx). Each ID is the publication filename without `.md`. For example, use `causalconf` for `causalconf.md`. Papers appear in array order

- Edit titles, dates, venues and DOIs in the publication files only
- Update the ID when renaming a file and remove it when deleting a paper. Duplicate or unknown IDs fail the build
- Set `ids={[]}` to hide the homepage section without changing the publications page

### Publication fields

| Field        | Type       | Description                                                                                              |
| :----------- | :--------- | :------------------------------------------------------------------------------------------------------- |
| `authors`    | `string[]` | Ordered names for display and citation metadata. If omitted, metadata uses BibTeX authors when available |
| `doi`        | `string`   | Bare DOI or doi.org URL for the DOI badge and citation metadata                                          |
| `category`   | `enum`     | Required key in `siteConfig.publicationCategories`                                                       |
| `topics`     | `string[]` | Optional browse labels for the research problem and system studied                                       |
| `venueShort` | `string`   | Required short venue label without a year (e.g. IEEE TSC). Use the full name if already short            |
| `venue`      | `string`   | Journal, conference or book publisher name                                                               |
| `citation`   | `string`   | Formatted academic citation (supports Markdown and math)                                                 |
| `pdf_url`    | `string`   | Local download path (`/files/paper.pdf`) or external PDF link for the `[PDF]` badge                      |
| `paper_url`  | `string`   | Publisher or preprint landing page for the Paper badge. Legacy DOI links are recognized                  |
| `slides_url` | `string`   | Slides presentation link                                                                                 |
| `code_url`   | `string`   | Code repository link                                                                                     |
| `bibtex`     | `string`   | Raw BibTeX entry with a 1-click copy badge; its `author` list feeds Google Scholar tags                  |

Choose `journals`, `conferences` or `books` explicitly. The category determines how the site interprets `venue`. Other configured keys retain the visible venue without assuming a journal or conference

The topic menu is built from publication entries and sorted alphabetically. Reuse existing spellings where possible. Blank labels are ignored, and differences in casing or whitespace are merged

Publication list filters combine category, topics and search terms. A paper must match every selected topic. Share links use one `topic` parameter per selection. Copy the filtered URL to share a selection

Site search matches topics, author names, DOI identifiers and resolver links, full venue names, abbreviations and publication years. Combine terms such as `Dou JPDC 2023` to narrow the results

DOIs must be unique across publications. Matching DOI values in `doi` and `paper_url` produce one badge. Conflicting identifiers fail validation. Resource links must use HTTP(S) or a site path such as `/files/paper.pdf`. Omit empty fields and encode spaces as `%20`

For institutional authors, omit `authors` and wrap each full organization name in braces in BibTeX, e.g. `author = {{Research and Development Group} and Smith, Jane}`

Use one name per author in publication order, e.g. `authors: ["Jane Doe", "Alex Smith"]`. Supply only verified values. Without authors or a usable BibTeX author list, author tags are omitted. The PDF button links to any configured PDF. Google Scholar metadata includes only a PDF in the same directory as the abstract, served from `public/` and no larger than 5 MB

### Example

This excerpt from [TurBO](../src/content/publications/turbo.md) shows the publication metadata. Follow the linked entry for the full citation, resources and abstract

```yaml
title: 'TurBO: A cost-efficient configuration-based auto-tuning approach for cluster-based big data frameworks'
date: '2023-07'
category: 'journals'
authors: ['Hui Dou', 'Lei Zhang', 'Yiwen Zhang', 'Pengfei Chen', 'Zibin Zheng']
venue: 'Journal of Parallel and Distributed Computing'
venueShort: 'JPDC'
doi: '10.1016/j.jpdc.2023.03.002'
description: 'TurBO tunes configuration settings for cluster-based big data frameworks while limiting the cost of tuning.'
toc: false
```

The list and detail pages place `venueShort` before the full venue and year. JSON-LD preserves the precision of quoted dates. Scholar tags use YYYY/MM/DD for complete dates and the year otherwise. BibTeX fields `volume`, `number` and numeric `pages` ranges supply the citation tags. The author highlight follows `author.publicationName`

## Shared fields

The table covers pages, publications and optional detail pages. News and research projects use the fields in their own sections. See the [content schemas](../src/content.config.ts) for the fields accepted by each collection

| Field            | Type         | Required      | Description                                                                                                                                                                              |
| :--------------- | :----------- | :------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`          | `string`     | **Yes**       | Nonblank item title (supports inline KaTeX math, e.g. `$E=mc^2$`)                                                                                                                        |
| `description`    | `string`     | No            | Short summary for SEO meta tags, social cards, and live search (`Cmd+K`)                                                                                                                 |
| `date`           | `YYYY-MM-DD` | _Collections_ | Required for publications, talks, blog and portfolio. For month precision use a quoted date such as `'2025-11'`                                                                          |
| `author_profile` | `boolean`    | No            | Shows author bio sidebar on desktop and expandable profile details on mobile (default: `true`)                                                                                           |
| `toc`            | `boolean`    | No            | Renders retractable Table of Contents when 2+ `h2`/`h3` headings exist (default: `true`)                                                                                                 |
| `image`          | `string`     | No            | Hero, card and social preview image (e.g. `/images/project.png`). Use PNG or JPEG, since social platforms ignore SVG. Without it, the page shares a generated card from `/og/<slug>.png` |
| `permalink`      | `string`     | No            | Custom URL slug override (supported on content collections in `baseContentSchema`)                                                                                                       |

For headings, links, math and diagrams in the body of an entry, see the [Markdown reference](MARKDOWN.md)

## Optional collections

Create the corresponding folder under `src/content/` and add a Markdown or MDX file to enable a collection. Restart `pnpm dev` after adding its first entry or removing its last one

### Talks & Presentations (`src/content/talks/`)

Keynotes, conference talks, seminar presentations, and tutorials.

#### Fields

| Field        | Type     | Description                                                               |
| :----------- | :------- | :------------------------------------------------------------------------ |
| `type`       | `string` | Talk format (e.g. `Keynote Talk`, `Conference Talk`, `Workshop Tutorial`) |
| `venue`      | `string` | Event name, host institution, and location                                |
| `slides_url` | `string` | Presentation slides link                                                  |

#### Example

```markdown
---
title: Scalable Graph Transformers for Protein Design
date: 2026-05-20
description: Keynote presentation on graph representation learning in biology
type: Keynote Talk
venue: International Conference on Machine Learning (ICML 2026), Vienna, Austria
slides_url: /files/slides2.pdf
---

Talk summary, abstract, slide embed, or related video links.
```

---

### Teaching (`src/content/teaching/`)

Undergraduate and graduate courses, guest lectures, and workshops.

#### Fields

| Field      | Type     | Description                                                               |
| :--------- | :------- | :------------------------------------------------------------------------ |
| `year`     | `number` | Academic year (e.g. `2026`)                                               |
| `semester` | `enum`   | Semester term (`Autumn`, `Fall`, `Spring`, `Summer`, `Winter`)            |
| `type`     | `string` | Course level (e.g. `Undergraduate Course`, `Graduate Course`, `Workshop`) |
| `venue`    | `string` | Department or university name                                             |

#### Example

```markdown
---
title: 'CS 229: Machine Learning & Scientific Computing'
year: 2026
semester: Spring
description: Graduate-level introduction to statistical learning and optimization
type: Graduate Course
venue: Department of Computer Science, University of Science
---

Course syllabus, grading policy, office hours, and lecture materials.
```

---

### Portfolio Projects (`src/content/portfolio/`)

Use this optional collection for software, datasets and research artifacts.

#### Fields

| Field        | Type     | Description                                         |
| :----------- | :------- | :-------------------------------------------------- |
| `timeline`   | `string` | Project active duration (e.g. `Aug 2025 – Present`) |
| `venue`      | `string` | Organization, lab, or institution name              |
| `pdf_url`    | `string` | Documentation or report link                        |
| `slides_url` | `string` | Presentation slides link                            |
| `code_url`   | `string` | Source code repository link                         |

#### Example

```markdown
---
title: Neural Force Fields Library
date: 2025-08-01
timeline: Aug 2025 – Present
description: Open-source PyTorch framework for molecular simulation
venue: AI for Science Lab
pdf_url: https://example.com/paper.pdf
code_url: https://github.com/username/project
---

Overview of the project, features, architectural diagram, and installation guide.
```

---

### Blog Posts (`src/content/blog/`)

Articles, research thoughts, and release announcements.

#### Fields

| Field       | Type         | Description                                                  |
| :---------- | :----------- | :----------------------------------------------------------- |
| `modified`  | `YYYY-MM-DD` | Last updated date                                            |
| `read_time` | `boolean`    | Displays estimated reading time badge (default: `true`)      |
| `tags`      | `string[]`   | Array of topic tags                                          |
| `draft`     | `boolean`    | Set to `true` to hide from listings, sitemaps, and RSS feeds |

#### Example

```markdown
---
title: Accelerating Scientific Discovery with Agentic AI
date: 2026-04-10
modified: 2026-04-12
description: How AI pair programmers streamline scientific experimentation
tags:
  - AI
  - Research
  - Tooling
read_time: true
toc: true
draft: false
---

Post content with full Markdown, math equations, code blocks, and diagrams.
```

## Adding a page or changing a URL

### Create a static page

Add a Markdown file under `src/content/pages/` and a matching route under `src/pages/`. Use the [Contact content](../src/content/pages/contact.md) and [Contact route](../src/pages/contact.astro) as a working pair. The route renders the content and passes its layout settings to the page. To list it in the header, update [navigation](CONFIG.md#navigation-and-appearance)

### URLs and breadcrumbs

- **URL Slugs**: The Markdown filename directly determines the route URL (e.g. `src/content/blog/neural-networks.md` $\rightarrow$ `/posts/neural-networks/`)
- **Permalink Override**: For a post, `permalink: /custom/path/` sets the canonical URL to `/posts/custom/path/`. The filename URL remains accessible but is excluded from the XML sitemap. Both paths must be unique within the collection. Use local paths such as `/research/论文/` without a scheme, query, fragment, whitespace, repeated slashes or dot segments. Write Unicode directly or percent-encode it once
- **Breadcrumbs Hierarchy**: When `breadcrumbs: true` is enabled in `src/data/siteConfig.ts`, breadcrumbs dynamically parse the URL path (e.g. `Home / Posts / Neural Networks`)
- **Segment Formatting**: Slug delimiters (hyphens `-` and underscores `_`) are converted to spaces, each word is capitalized in Title Case (`neural-networks` $\rightarrow$ `Neural Networks`), and known acronyms (`API`, `RSS`, `FAQ`, `PDF`, `HTML`, `JSON`, `XML`) are automatically capitalized in uppercase
