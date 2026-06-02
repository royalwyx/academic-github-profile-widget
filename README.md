# Academic GitHub Profile Widget

[![MIT License](https://img.shields.io/badge/license-MIT-0a7f4f.svg)](LICENSE)
[![OpenAlex](https://img.shields.io/badge/data-OpenAlex-0366d6.svg)](https://openalex.org)
[![TypeScript](https://img.shields.io/badge/built%20with-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

Generate a clean SVG research profile card for a GitHub profile README, lab repo,
or academic software project. The widget is rendered as plain SVG, so it embeds
well in Markdown and does not need client-side JavaScript.

![Academic GitHub Profile Widget demo](docs/screenshot.png)

## Preview

![Dr. Ada Lovelace academic profile](examples/research-card.svg)

The bundled preview uses fictional fixture data. Live generation uses the OpenAlex
API and requires a free `OPENALEX_API_KEY`.

## Quick Start

```bash
npm install
npm run generate:demo
npm run dev
```

Generate from a real OpenAlex author profile:

```bash
npm run build:cli
OPENALEX_API_KEY=your-key \
node dist/cli/index.js generate \
  --author A1234567890 \
  --out examples/research-card.svg \
  --markdown-out examples/embed.md \
  --theme light \
  --accent "#0366d6"
```

Embed the generated SVG:

```md
![Academic profile](examples/research-card.svg)
```

## CLI

```bash
node dist/cli/index.js generate \
  --author A1234567890 \
  --out assets/research-card.svg \
  --theme light \
  --accent "#0366d6"
```

Options:

- `--author <id>`: OpenAlex Author ID, for example `A1234567890`
- `--out <file>`: output SVG path
- `--markdown-out <file>`: optional Markdown snippet path
- `--theme <light|dark>`: widget theme
- `--accent <hex>`: accent color
- `--demo`: use the fictional fixture and skip OpenAlex calls

## GitHub Action Refresh

Add a repository secret named `OPENALEX_API_KEY` and a repository variable named
`OPENALEX_AUTHOR_ID`. The workflow in
[`.github/workflows/update-widget.yml`](.github/workflows/update-widget.yml)
regenerates `examples/research-card.svg` weekly and commits changes only when
the card differs.

## Deploy the Demo

The demo app is ready for GitHub Pages. After pushing to GitHub, enable Pages
with GitHub Actions as the source. The workflow in
[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)
builds `dist/web` and publishes it to:

```text
https://royalwyx.github.io/academic-github-profile-widget/
```

## Use Cases

- Add publication metrics to a GitHub profile README.
- Show researcher context in lab software repositories.
- Attach scholarly impact evidence to reproducibility packages.
- Create a compact academic card for project websites or docs.
- Keep recent papers visible without editing Markdown by hand.

## Data Source

V1 uses OpenAlex only. The CLI fetches the author object and the three most
recent works, then renders a deterministic SVG. Useful OpenAlex references:

- [Author object](https://docs.openalex.org/api-entities/authors/author-object)
- [Works filtering](https://docs.openalex.org/api-entities/works/filter-works)
- [Sorting entity lists](https://docs.openalex.org/how-to-use-the-api/get-lists-of-entities/sort-entity-lists)
- [Rate limits and authentication](https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication)

## Development

```bash
npm run lint
npm run test
npm run build
npm run screenshot
```

The screenshot command starts the Vite demo and writes `docs/screenshot.png`.

## License

MIT
