# Contributing to the AHU AIOps website

Clone [the repository](https://github.com/AHU-AIOps/ahu-aiops.github.io), follow the [local setup](README.md#local-development) and branch from `master`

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

## Pull requests

Use Conventional Commits for commits and PR titles, for example `docs: update publication guidelines`. The [title check](.github/workflows/pr-lint.yml) enforces this on PRs

Keep changes focused and use the [PR template](.github/pull_request_template.md)
