---
name: aiops-add-publication
description: Add a new publication to the AHU AIOps website from a DOI, arXiv ID, BibTeX entry or publisher URL. Check for duplicates and verify metadata.
---

# Add a publication

## 1. Check for Duplicates

Search `src/content/publications/` for the DOI, arXiv ID and title. If the paper is already there, update that file instead of creating a new one (e.g. a preprint that is now published)

## 2. Fetch Metadata

| Input   | Metadata                                                                                      | BibTeX                                                             |
| :------ | :-------------------------------------------------------------------------------------------- | :----------------------------------------------------------------- |
| arXiv   | `curl -s "https://export.arxiv.org/api/query?id_list=<id>"` (title, authors, date, abstract)  | `curl -s https://arxiv.org/bibtex/<id>`                            |
| DOI     | `curl -sL -H "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>`         | `curl -sL -H "Accept: application/x-bibtex" https://doi.org/<doi>` |
| BibTeX  | Read the fields from the entry; look up its `doi` or `eprint` field as above for the abstract | Use as given                                                       |
| Web URL | Find the DOI or arXiv ID on the page, then use the matching row                               | —                                                                  |

If an arXiv paper has a published version (`<arxiv:doi>` or `<arxiv:journal_ref>` in the response), use the published venue and date and keep the arXiv link. If the network is unavailable, ask the user to paste the BibTeX entry

## 3. Write and verify

Use the [publication example](../../../docs/CONTENT.md#publications) and match existing entries in `src/content/publications/`

- Choose a stable filename and set the required `category`. Use `venue` for the full name and set the required `venueShort` to its abbreviation without the year. Repeat the name if already short. Confirm a new category before adding it
- Verify the date and venue. Use a quoted `YYYY-MM` when only the month is known. Do not invent a day. Omit unknown optional fields
- Follow [Summaries and abstracts](../../../docs/CONTENT.md#summaries-and-abstracts) for the short `description` and the full published abstract
- Use the published citation when available
- List verified names in `authors` in publication order. Omit the field when relying on BibTeX. Never substitute the site author
- Store the bare DOI in `doi`, a distinct publisher or preprint page in `paper_url` and a direct PDF link in `pdf_url`. Include code and slides only when verified
- Check DOI uniqueness ignoring case and resolver prefixes. Use HTTP(S) or root-relative resource links. For institutional authors, omit `authors` and protect each full organization name with braces in BibTeX
- Store BibTeX as a YAML block scalar and omit the `abstract`, `file` and `keywords` fields

The publication list updates automatically. Edit the curated selection in `src/content/pages/about.mdx` only when requested

Run the [verification steps](../../../CONTRIBUTING.md#verification)
