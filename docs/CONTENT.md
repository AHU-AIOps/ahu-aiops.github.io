# ✍️ Content Authoring Guide (`CONTENT.md`)

## 1. Directory Structure & File Naming Conventions

All content collections live in `src/content/`. Astro Content Layer validates every entry against schemas defined in [`src/content.config.ts`](../src/content.config.ts).

| Collection       | Directory                   | Recommended Naming | URL Route                    |
| :--------------- | :-------------------------- | :----------------- | :--------------------------- |
| **Publications** | `src/content/publications/` | `paper-title.md`   | `/publications/[...slug]/`   |
| **Projects**     | `src/content/projects/`     | `project-title.md` | `/projects/#project-title`   |
| **News**         | `src/content/news/`         | `announcement.md`  | Homepage and news archive    |
| **Talks**        | `src/content/talks/`        | `talk-title.md`    | `/talks/[...slug]/`          |
| **Teaching**     | `src/content/teaching/`     | `course-name.md`   | `/teaching/[...slug]/`       |
| **Portfolio**    | `src/content/portfolio/`    | `project-name.md`  | `/portfolio/[...slug]/`      |
| **Blog Posts**   | `src/content/blog/`         | `post-title.md`    | `/posts/[...slug]/`          |
| **Pages**        | `src/content/pages/`        | `page-slug.md`     | Rendered on dedicated routes |

The blog, talks, teaching and portfolio collections are optional. Create the corresponding directory and add a Markdown or MDX entry to enable a collection. Restart `pnpm dev` after adding the first entry or removing the last one

All collections accept both `.md` and `.mdx` files. Use Markdown for regular content and [MDX](https://docs.astro.build/en/guides/integrations-guide/mdx/) when you need to import components or use expressions

### URL Slugs & Breadcrumbs Generation

- **URL Slugs**: The Markdown filename directly determines the route URL (e.g. `src/content/blog/neural-networks.md` $\rightarrow$ `/posts/neural-networks/`)
- **Permalink Override**: For a post, `permalink: /custom/path/` sets the canonical URL to `/posts/custom/path/`. The filename URL remains accessible but is excluded from the XML sitemap. Both paths must be unique within the collection. Use local paths such as `/research/论文/` without a scheme, query, fragment, whitespace, repeated slashes or dot segments. Write Unicode directly or percent-encode it once
- **Breadcrumbs Hierarchy**: When `breadcrumbs: true` is enabled in `src/data/siteConfig.ts`, breadcrumbs dynamically parse the URL path (e.g. `Home / Posts / Neural Networks`)
- **Segment Formatting**: Slug delimiters (hyphens `-` and underscores `_`) are converted to spaces, each word is capitalized in Title Case (`neural-networks` $\rightarrow$ `Neural Networks`), and known acronyms (`API`, `RSS`, `FAQ`, `PDF`, `HTML`, `JSON`, `XML`) are automatically capitalized in uppercase

---

## 2. Universal Frontmatter Fields

The following base properties are available across content collections and static pages (defined in `baseContentSchema` and `layoutSchema` in `src/content.config.ts`):

| Field            | Type         | Required      | Description                                                                                                                                                                              |
| :--------------- | :----------- | :------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`          | `string`     | **Yes**       | Nonblank item title (supports inline KaTeX math, e.g. `$E=mc^2$`)                                                                                                                        |
| `description`    | `string`     | No            | Short summary for SEO meta tags, social cards, and live search (`Cmd+K`)                                                                                                                 |
| `date`           | `YYYY-MM-DD` | _Collections_ | Required for publications, talks, blog and portfolio. For month precision use a quoted date such as `'2025-11'`                                                                          |
| `author_profile` | `boolean`    | No            | Shows author bio sidebar on desktop and follow toggle on mobile (default: `true`)                                                                                                        |
| `toc`            | `boolean`    | No            | Renders retractable Table of Contents when 2+ `h2`/`h3` headings exist (default: `true`)                                                                                                 |
| `image`          | `string`     | No            | Hero, card and social preview image (e.g. `/images/project.png`). Use PNG or JPEG, since social platforms ignore SVG. Without it, the page shares a generated card from `/og/<slug>.png` |
| `permalink`      | `string`     | No            | Custom URL slug override (supported on content collections in `baseContentSchema`)                                                                                                       |

---

## 3. Publications (`src/content/publications/`)

Research papers, preprints, books, and conference articles.

### Unique Fields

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

Use one name per author in publication order, e.g. `authors: ["Jane Doe", "Alex Smith"]`. Supply only verified values. Without authors or a usable BibTeX author list, author tags are omitted. Only `pdf_url` generates a PDF badge and `citation_pdf_url`

### Example

This excerpt from [TurBO](../src/content/publications/turbo.md) shows the publication metadata. Follow the linked entry for the full citation and resources

```yaml
title: 'TurBO: A cost-efficient configuration-based auto-tuning approach for cluster-based big data frameworks'
date: '2023-07'
category: 'journals'
authors: ['Hui Dou', 'Lei Zhang', 'Yiwen Zhang', 'Pengfei Chen', 'Zibin Zheng']
venue: 'Journal of Parallel and Distributed Computing'
venueShort: 'JPDC'
doi: '10.1016/j.jpdc.2023.03.002'
```

The list and detail pages place `venueShort` before the full venue and year. Keep the year out of the label. Citation metadata uses the full venue. The author highlight follows `author.publicationName`

---

## 4. Talks & Presentations (`src/content/talks/`)

Keynotes, conference talks, seminar presentations, and tutorials.

### Unique Fields

| Field        | Type     | Description                                                               |
| :----------- | :------- | :------------------------------------------------------------------------ |
| `type`       | `string` | Talk format (e.g. `Keynote Talk`, `Conference Talk`, `Workshop Tutorial`) |
| `venue`      | `string` | Event name, host institution, and location                                |
| `slides_url` | `string` | Presentation slides link                                                  |

### Example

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

## 5. Teaching (`src/content/teaching/`)

Undergraduate and graduate courses, guest lectures, and workshops.

### Unique Fields

| Field      | Type     | Description                                                               |
| :--------- | :------- | :------------------------------------------------------------------------ |
| `year`     | `number` | Academic year (e.g. `2026`)                                               |
| `semester` | `enum`   | Semester term (`Autumn`, `Fall`, `Spring`, `Summer`, `Winter`)            |
| `type`     | `string` | Course level (e.g. `Undergraduate Course`, `Graduate Course`, `Workshop`) |
| `venue`    | `string` | Department or university name                                             |

### Example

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

## Research Projects (`src/content/projects/`)

Add one Markdown file per grant in [projects/](../src/content/projects/), with the title, start year and funding source in its frontmatter. Keep the filename stable to preserve links to its section on the Projects page. Set `endYear`, `role` and `grant` per entry when known. The page sorts projects by start year, newest first.

---

## 6. Portfolio Projects (`src/content/portfolio/`)

Use this optional collection for software, datasets and research artifacts.

### Unique Fields

| Field        | Type     | Description                                         |
| :----------- | :------- | :-------------------------------------------------- |
| `timeline`   | `string` | Project active duration (e.g. `Aug 2025 – Present`) |
| `venue`      | `string` | Organization, lab, or institution name              |
| `pdf_url`    | `string` | Documentation or report link                        |
| `slides_url` | `string` | Presentation slides link                            |
| `code_url`   | `string` | Source code repository link                         |

### Example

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

## 7. Blog Posts (`src/content/blog/`)

Articles, research thoughts, and release announcements.

### Unique Fields

| Field       | Type         | Description                                                  |
| :---------- | :----------- | :----------------------------------------------------------- |
| `modified`  | `YYYY-MM-DD` | Last updated date                                            |
| `read_time` | `boolean`    | Displays estimated reading time badge (default: `true`)      |
| `tags`      | `string[]`   | Array of topic tags                                          |
| `draft`     | `boolean`    | Set to `true` to hide from listings, sitemaps, and RSS feeds |

### Example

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

---

## 8. Static Pages (`src/content/pages/`)

| Route        | Source                                          | What to edit                                                                     |
| ------------ | ----------------------------------------------- | -------------------------------------------------------------------------------- |
| `/`          | [about.mdx](../src/content/pages/about.mdx)     | Biography, interests, recruitment, manually selected papers and academic service |
| `/students/` | [students.md](../src/content/pages/students.md) | Programs, training, honors and alumni careers                                    |
| `/contact/`  | [contact.md](../src/content/pages/contact.md)   | Contact details and office location                                              |
| `/terms/`    | [terms.md](../src/content/pages/terms.md)       | Site information and credits                                                     |

Use graduation years for alumni, with English and Chinese names for graduates and employers. Keep the introduction independent of the number of rows

### Creating Custom Static Pages

1. Create a markdown entry in `src/content/pages/<slug>.md`:

   ```markdown
   ---
   title: Research Statement
   description: Institutional research overview and future directions
   ---

   Page content with markdown formatting, KaTeX math equations, and diagrams.
   ```

2. Each page appears in the search index. The production build fails if the indexed URL has no matching HTML page. Create the corresponding Astro route in `src/pages/<slug>.astro`:

   ```astro
   ---
   import { getEntry, render } from 'astro:content';

   import PageLayout from '@layouts/PageLayout.astro';

   const entry = await getEntry('pages', '<slug>');
   if (!entry) throw new Error("Missing '<slug>' page in content/pages");

   const { Content } = await render(entry);
   ---

   <PageLayout
     title={entry.data.title}
     description={entry.data.description}
     authorProfile={entry.data.author_profile}
     toc={entry.data.toc}
     image={entry.data.image}
   >
     <Content />
   </PageLayout>
   ```

---

## 9. Rich Media, Diagrams & Mathematical Formatting

The site supports KaTeX math, interactive Mermaid diagrams, Plotly scientific charts, callouts, and syntax-highlighted code blocks across all markdown entries.

For the comprehensive syntax reference and formatting examples, see [`docs/MARKDOWN.md`](MARKDOWN.md)

## News

Add one Markdown file per announcement under `src/content/news/`. Use a quoted `date` in the frontmatter (`'YYYY'`, `'YYYY-MM'` or `'YYYY-MM-DD'`) and write the announcement in the body. Link to a publication detail page or an official award announcement using Markdown. Use the date the event occurred, at the precision known

The homepage shows the five latest entries, newest first. Starting with the sixth entry, it also links to the year-grouped archive at `/news/`. Restart the development server after adding the first entry
