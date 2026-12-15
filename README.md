# Dispense

A small Astro documentation site for the didactic material that used to live in
the Slidev decks. It is intentionally simpler than a presentation: each deck
becomes a compact study module. The left bar switches between a few large
sections, one visible at a time, while detailed explanations live in
collapsible blocks.

## Development

```sh
bun install
bun run dev
bun run build
```

The dev server runs on <http://localhost:4321>.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, builds the site and
uploads `dist/` to the `marini-didattica-dispense` Cloudflare Pages project
(<https://dispense.didattica.mattia-marini.com/>). It needs the
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets, and the
Pages project must exist first:

```sh
npx wrangler pages project create marini-didattica-dispense --production-branch=main
```

## Content

One file per deck:

```text
src/content/docs/<track>/<deck>.mdx
```

The collection schema lives in `src/content.config.ts`. Frontmatter:

```yaml
---
title: Introduzione a Python
track: prime
order: 1
summary: Le regole d'oro per scrivere codice.
---
```

The URL is derived from the file path, e.g.
`src/content/docs/prime/1-introduzione-python.mdx` ->
`/prime/1-introduzione-python/`.

Content rules:

- 3–6 conceptual `##` sections per module, no preamble before the first one;
- top layer: a short lead and/or 2–5 key bullet points;
- `###` subsections and `####` sub-subsections form the collapsible tree in the
  left bar;
- details, examples, tables and code go inside `<Collapse title="...">...</Collapse>`;
  use default boxed collapses for examples/reference material and
  `variant="plain"` for explanations that should read like top-level content;
- no slide layouts, slide separators, raw HTML wrappers or per-deck scripts;
- see `AGENTS.md` for the full authoring contract.

The landing page is temporary and only links the modules.

## Design

The visual language is copied from the main site in
`../marini-didattica.github.io`: same OKLCH tokens, Inter, spacing, surfaces and
light/dark theme. Documentation-specific typography is in
`src/styles/docs.css`. Code blocks use Astro Expressive Code with the
Catppuccin Latte/Mocha themes.
