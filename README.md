# AHU AIOps website

Source for the AIOps research group website at Anhui University, built with Astro, TypeScript and Tailwind CSS

## Local development

Use Node.js 24 and the pnpm version pinned in [package.json](package.json)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4321](http://localhost:4321) to preview the site

## Maintenance

- [Site configuration and navigation](docs/CONFIG.md)
- [Content collections and publications](docs/CONTENT.md)
- [Markdown and math](docs/MARKDOWN.md)
- [Development, testing and pull requests](CONTRIBUTING.md)

Run `pnpm generate:favicons` after changing `public/favicon.svg`

## Deployment

Select GitHub Actions as the Pages source in the repository settings. The [CI workflow](.github/workflows/ci.yml) checks pull requests targeting `master` and publishes successful builds from pushes to `master`. Manual runs deploy only from `master`. Other branches run checks without publishing

## Credits

Based on [Academic Pages Astro](https://github.com/arghyadipchak/academicpages-astro) under the [MIT license](LICENSE)
