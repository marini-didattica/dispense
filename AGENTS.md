# Development

## Setup

```sh
bun install
```

## Commands

- `bun run dev` — regenerate content/PDFs and start Vite.
- `bun run content:build` — validate/compile MDX into `src/data/content.json`
  and regenerate `src/data/module-maps.ts`.
- `bun run pdf:build` — compile every deck to a Typst PDF in `public/pdf/`.
- `bun run build` — content + PDF build, `tsc --noEmit`, and production build in `dist/`.
- `bun run preview` — preview the production build.

Typst 0.15 must be installed as `typst` on the PATH for the PDF build (the CI
workflow installs it with `typst-community/setup-typst`; `TYPST` overrides the
binary path). When starting a dev server as an agent, use background mode and
stop it when done. Do not commit generated `dist/` or `public/pdf/`.

## Architecture

- Vite + vanilla TypeScript SPA; one production app only (no options showcase,
  no Astro).
- `scripts/lib/source.mjs` parses each MDX deck once into the shared document
  structure (preamble -> sections -> groups -> AST nodes).
- `scripts/build-content.mjs` converts the shared AST to the normalized JSON
  tree (`modules -> sections -> lead/groups -> blocks`) for the website.
- `scripts/build-pdfs.mjs` + `scripts/typst/dispensa.typ` render the same AST
  as Typst and compile one PDF per deck at `public/pdf/<module>.pdf`. Only the
  reading-page content is exported (no Mappa concettuale). JSX components not
  in the `PDF_STATIC_COMPONENTS` allowlist (`Collapse`) are treated as
  interactive and omitted entirely from the PDF export.
- `src/lib/app.ts` renders the home page, module reader with Dispense 3.0
  layout (including the Scarica PDF button), and the Mappa concettuale reduced
  view at `/<module>/mappa/`.
- `src/lib/map-view.ts` + `src/data/maps.ts` implement the interactive
  flower-shaped conceptual maps. Prime → Python idiomatico uses the curated
  `src/data/python-idiomatico-map.ts`; every other module gets maps generated
  from the content by `scripts/build-maps.mjs` into `src/data/module-maps.ts`.
- Default layout is single column (`data-layout="column"`); the wider layout
  remains available through the header/preferences toggle.
- Every module exposes a navbar link to `/<module>/mappa/` with maps for every
  section (multiple maps for longer sections, exercise categories as topic
  branches on collected exercise sections).
- Settings (`theme`, `font`, `size`, `spacing`, `align`) use the shared
  `didattica-settings` cookie/localStorage contract; `data-font="archivo"` is
  the default. Layout is stored locally (`didattica-dispense-layout`).

## Content structure

The content is a compact study outline, not a transcript of the slides.

- Each module must have 3–6 main sections (`##`), grouped by concept.
- Start immediately after the frontmatter with the first `##` section; no
  preamble.
- At the top of each section keep only the essential idea (short lead and/or
  2–5 key bullets). Move details under 2–4 `###` subsections and into
  `<Collapse title="...">...</Collapse>` blocks.
- Use default boxed collapses for examples/reference/code and
  `variant="plain"` for explanatory blocks.
- Only `<Collapse>` is allowed as JSX today. No imports, raw HTML wrappers or
  per-deck scripts. New JSX components are omitted from PDFs by default; add
  them to `PDF_STATIC_COMPONENTS` in `scripts/build-pdfs.mjs` only if they are
  static, print-safe content.
- Keep Italian prose/terminology; convert math as `$...$` / `$$...$$`; images
  go under `public/` and are referenced root-relative (e.g. `/vscode-web/01.png`).

## Workflow

1. Edit MDX in `src/content/docs/`.
2. Run `bun run build` (regenerates `src/data/content.json`).
3. Do not hand-edit `src/data/content.json` or `src/data/module-maps.ts`; run
   `bun run content:build` (or `bun run build`) to regenerate them.
