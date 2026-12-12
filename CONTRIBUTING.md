# Contributing to the AHU AIOps website

## Development

For a quick text correction, you can edit the file directly on GitHub. To preview the site as you edit, run it locally or use GitHub Codespaces

### Local development

Clone [the repository](https://github.com/AHU-AIOps/ahu-aiops.github.io) and branch from `master`. Use Node.js 24 and the pnpm version pinned in [package.json](package.json). From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4321](http://localhost:4321) to preview your edits

### GitHub Codespaces

1. On the [repository page](https://github.com/AHU-AIOps/ahu-aiops.github.io), select **Code → Codespaces → Create codespace on master**
2. Wait for the [development container](.devcontainer/devcontainer.json) to finish installing dependencies, then run `corepack pnpm dev` in the terminal
3. Open the preview when prompted, or select **Ports → 4321 → Open in Browser**. Edit a file and save it to see the updated page

## Verification

Install Chromium once with `pnpm exec playwright install chromium`

Run these checks from the repository root before submitting changes. Use `pnpm format` to apply formatting fixes and review the diff before committing

```sh
pnpm verify
pnpm build
CI=1 pnpm test
```

`pnpm verify` checks lint, formatting and types. The build validates content. Playwright uses the production preview in CI mode and scans the generated pages for broken internal links and missing assets

For faster iteration, `pnpm test` uses the development server and skips build-only checks. Set `TEST_PORT` to change the port. SEO checks run on desktop only

```sh
pnpm test tests/core.spec.ts
pnpm test -g "search" --project="Desktop Chrome"
```

## Commits and pull requests

Use Conventional Commits for commit messages and PR titles. Write a short imperative subject, e.g. `content: announce the MUAD paper in IEEE TSC`. A scope is optional, e.g. `fix(publications): restore topic filters on reload`

### Choose a type

Describe the main outcome of the change. A file under `src/data/` can serve several purposes. For example, updating an affiliation in `siteConfig.ts` is `content`, adding a publication category that visitors can filter by is `feat`, and correcting a setting that breaks canonical URLs is `fix`

| Type       | Use when the change…                                                                                       | Example subject                                |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `content`  | Publishes or corrects information visitors read, including news, profiles, publications and resource links | correct the PDF URL in the DeepCAT entry       |
| `feat`     | Adds a capability or intentionally changes how visitors browse or interact with the site                   | add topic filters to the publication list      |
| `fix`      | Restores expected behavior in the site or its tooling                                                      | make each PDF button open its own paper        |
| `docs`     | Explains how to develop, configure or maintain the site                                                    | document how to publish a news entry           |
| `style`    | Changes source formatting, such as indentation or line breaks                                              | normalize indentation in Astro components      |
| `refactor` | Reorganizes the implementation while preserving behavior                                                   | share date formatting across publication cards |
| `perf`     | Improves speed or reduces resource use                                                                     | reduce the size of the search index            |
| `test`     | Adds or corrects automated checks as the main change                                                       | cover multiple selected topics on reload       |
| `build`    | Changes dependencies, build tools or how the site is built                                                 | upgrade Astro and refresh the lockfile         |
| `ci`       | Changes automated checks or deployment workflows                                                           | accept content PR titles in GitHub Actions     |
| `chore`    | Handles routine repository upkeep                                                                          | refresh editor settings                        |
| `revert`   | Reverses an earlier commit                                                                                 | revert the publication filter redesign         |

For appearance changes, use `content` when replacing a logo or portrait, `feat` when introducing a new layout or theme, and `fix` when correcting a display problem such as mobile overflow. Reserve `style` for formatting the source itself

### Group related changes

Keep changes that deliver one outcome together. A feature commit can include its implementation, tests and usage notes. Split changes that can ship independently. For example, the News section belongs in a `feat` commit, and its first announcement belongs in a `content` commit

Choose the PR title type by the same rule, using the main outcome of the whole PR. The [PR title check](.github/workflows/pr-lint.yml) enforces the allowed types. Use the [PR template](.github/pull_request_template.md)
