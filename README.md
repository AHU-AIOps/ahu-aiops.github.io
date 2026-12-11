# AHU AIOps website

[Website](https://aituning.cn/) of the [AIOps research group](https://github.com/AHU-AIOps) at Anhui University, built with Astro, TypeScript and Tailwind CSS

## Local development

Use Node.js 24 and the pnpm version pinned in [package.json](package.json)

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4321](http://localhost:4321) to preview the site

## Maintenance

Edit the [homepage](src/content/pages/about.mdx), [student information](src/content/pages/students.md) and [contact details](src/content/pages/contact.md) in Markdown. Maintain one Markdown file per [research project](src/content/projects/). The [publication list](src/content/publications/) is generated separately from the homepage selection

- [Site configuration and navigation](docs/CONFIG.md)
- [Content collections and publications](docs/CONTENT.md)
- [Markdown and math](docs/MARKDOWN.md)
- [Development, testing and pull requests](CONTRIBUTING.md)

Run `pnpm generate:favicons` after changing `public/favicon.svg` or `public/favicon.png` (SVG takes priority)

## Deployment

Select GitHub Actions as the Pages source in the repository settings. The [CI workflow](.github/workflows/ci.yml) checks pull requests targeting `master` and publishes successful builds from pushes to `master`. Manual runs deploy only from `master`. Manual runs on other branches only run checks

## Credits

Based on [Academic Pages Astro](https://github.com/arghyadipchak/academicpages-astro) under the [MIT license](LICENSE)
