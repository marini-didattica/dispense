# Dispense — Showcase delle 18 edizioni + dashboard

Eighteen independent redesigns of the `dispense` study site plus a dashboard redesign of the main site, built from the same
content (`../src/content/docs/**/*.mdx`), each with its own project, stack and
visual language. An orchestrator starts all of them locally and serves a gallery
with live status and links.

## Quick start

From `dispense/`:

```sh
bun run showcase        # or: npm run showcase
bun run showcase:open   # also opens http://localhost:4000/ in the browser
```

The orchestrator (zero dependencies, Node >= 22.12):

1. Rebuilds `shared/content.json` from the MDX sources and copies it (plus
   `public/vscode-web` images) into every project.
2. Installs missing dependencies if a project has no `node_modules`.
3. Starts the eighteen dev servers on ports `4101`–`4118` plus the main-site dashboard on `4119`.
4. Serves the gallery on <http://localhost:4000/> with a `/api/status` endpoint
   that checks every port in real time.

Press `Ctrl+C` to stop every server cleanly. Set `SHOWCASE_PORT` to change the
gallery port, `SHOWCASE_VERBOSE=1` to stream child logs.

## Version switcher

Every site has a **Versioni** dropdown in its navbar (a native `<details>` menu,
so it works without JavaScript state). It lists all eighteen editions by group
(Versioni 3.0, Versioni 2.0, Figli di Atlante e Officina, Fullscreen, Primi esperimenti, Edizioni 1.0), marks the current edition, and links
to the **same module and hash** on the other local port. Switching from a module
keeps you on that module in the new look.

## Children of Atlante & Officina (new)

Three editions derived from the two favourites (Atlante 2.0 + Officina 2.0):

| # | Edition | Stack | Port | Character |
|---|---------|-------|------|-----------|
| 12 | **Atlante Tecnico** | Astro | 4112 | Atlante's editorial architecture with Officina restraint: cool paper, petrolio accent, mono labels, flat surfaces, less decoration; justified on by default + toggle. |
| 13 | **Officina Editoriale** | Vanilla TS + Vite | 4113 | Officina's technical structure (left index, sheets, `[+]` details) on warm editorial paper with Newsreader display + Manrope body; no background grid; default light (Notte available). |
| 14 | **Notturno** | Astro | 4114 | Atlante in nocturnal mode: blue-green ink, petrolio + copper accents, warm serif reading, dark by default with light option; justified on by default + toggle. |

## Fullscreen versions (new)

Keep the same architecture as the favourites, remove the narrow centred column and spread the concepts across the full width (not the sticky spread of Anfiteatro):

| # | Edition | Stack | Port | Layout |
|---|---------|-------|------|--------|
| 15 | **Atlante Fullscreen** | Astro | 4115 | Left chapter index; full-width chapter cards; «In sintesi» shown as paragraph + key points side by side; subsections as independent cards flowing in 2 columns (3 on very wide screens). |
| 16 | **Officina Fullscreen** | Vanilla TS + Vite | 4116 | Left compact index; no outer sheet box, just section header + lead + groups as clean cards in 2 columns (3 on very wide screens); lead paragraph and bullets side by side. |

## Versioni 3.0 (new)

The technical line taken to its cleanest form, built on Officina Fullscreen:

| # | Edition | Stack | Port | Character |
|---|---------|-------|------|-----------|
| 17 | **Officina 3.0** | Vanilla TS + Vite | 4117 | Officina Fullscreen with less clutter: larger, airier left table of contents; subsections are collapsible cards (single-collapse subsections are flattened to one layer); no «Approfondimento» kicker or redundant open/close labels; no «Torna su» button; Focus-style reading preferences panel (theme chiaro/seppia/scuro, font Officina/Atkinson/OpenDyslexic/sistema, text size 1–4, line spacing, left/justified alignment); **layout toggle** in the header / preferences to switch between the wide Officina 3.0 view (2–3 columns) and the centered single-column view of Officina 2.0. |
| 18 | **Officina Mappa** | Vanilla TS + Vite | 4118 | Same fullscreen layout and reading controls as Officina 3.0, but under each main section of **Python idiomatico** (Prime) there is an interactive flower-shaped conceptual map: root topic in the centre, subsections branching in every direction, leaf concepts, and clickable nodes that open a detailed summary panel. Other modules show a «mappa in arrivo» notice with a link to Officina 3.0. |

## Main-site dashboard restyling (showcase extra)

| # | Project | Stack | Port | What it is |
|---|---------|-------|------|------------|
| 19 | **Officina Dashboard** (`19-officina-dashboard`) | Vanilla TS + Vite | 4119 | The dashboard of the main site (`marini-didattica.github.io` / `didattica.mattia-marini.com`) rebuilt with the Officina 3.0 look: technical header with section nav (Prime/Seconde/Olimpiadi + Materiale/Judge), hero with dashboard schema, readouts, cards for all five destinations, section pages with real slide cards (TOC, difficulty stars, tags, metadata), **Area riservata** with client-side code validation, and the reading preferences panel. It mirrors the main site's routes `/`, `/prime`, `/seconde`, `/olimpiadi`, `/area-riservata` and is showcased in the gallery as an extra option — it is intentionally not part of the dispense «Versioni» dropdown because its content is the main site, not a dispense module. |

## The editions

### New 2.0 versions (response to feedback)

| # | Edition | Stack | Port | Changes in 2.0 |
|---|---------|-------|------|----------------|
| 06 | **Atlante 2.0** | Astro | 4106 | Cooler stone/ink-blue palette, flatter and more serious cards, thin chapter rules, **justified text on by default** with hyphenation and a header toggle (Giustificato / A bandiera); always disabled below 680px for readability. |
| 07 | **Focus 2.0** | Svelte 5 + Vite | 4107 | Calmer slate-blue accent, squarer shapes, flatter cards, blue-slate section hues; new `Aa` setting **Allineamento del testo** (A bandiera / Giustificato, default left for accessibility); same OpenDyslexic, size and spacing controls. |
| 08 | **Officina 2.0** | Vanilla TS + Vite | 4108 | Much less clutter: fainter grid, larger body text, fewer nested boxes and dashed borders, softer code blocks, simplified labels, wider layout. Still dark-first with the Giorno theme. |

### New blended examples

| # | Edition | Stack | Port | Idea |
|---|---------|-------|------|------|
| 09 | **Istituto** | React + Vite | 4109 | The requested blend: Atlante/Focus readability + Officina technical rigour. Literata serif body + Space Grotesk headings, muted ink/stone palette, **sections at the top + subsections on the right + module info on the left**, full-width three-column layout, justified text on by default with header toggle. |
| 10 | **Trattato** | Vanilla TS + Vite | 4110 | LaTeX feel: Source Serif 4, **justified text with hyphenation by default**, classic numbered section rules, serif italic abstracts, booktabs tables, academic notes, light code blocks (dark in Notte theme), text size cycle (100/110/120%), toggle Giustificato / A bandiera. |
| 11 | **Anfiteatro** | Vanilla TS + Vite | 4111 | Full-bleed layout with no narrow centred column: each section is a two-page spread across the viewport — sticky left page with big number, title and «In sintesi», right page with groups and collapsible details. Justified on by default + toggle. |

### Original 1.0 editions (now with Versioni menu)

| # | Edition | Stack | Port | Character |
|---|---------|-------|------|-----------|
| 01 | **Atlante** | Astro | 4101 | Editorial paper, Newsreader serif + Manrope, sticky chapter index, continuous reading. |
| 02 | **Bento** | React + Vite | 4102 | Coloured bento tiles, one chapter at a time, top chapter tabs, right outline. |
| 03 | **Focus** | Svelte 5 + Vite | 4103 | Accessibility-first Atkinson Hyperlegible, `Aa` panel (OpenDyslexic, sizes, spacing, 3 themes), stepped navigation. |
| 04 | **Quaderno** | Vue 3 + Vite | 4104 | Paper notebook: ruled margins, taped yellow «In sintesi» notes, index tabs, chalkboard code. |
| 05 | **Officina** | Vanilla TS + Vite | 4105 | Blueprint home, console sidebar index, `[+]` details, terminal code, dark-first. |

## Notes on justification & full-width layouts

- **Giustificato vs a bandiera**: the 2.0 and new examples test full justification
  with `text-align: justify`, `hyphens: auto`, `hyphenate-limit-chars` and
  `lang="it"`. On desktop measures (~45–55rem) the justified paragraphs read
  like LaTeX. On narrow mobile screens (<680px) justification is automatically
  turned off in the new examples to avoid wide word gaps; Focus 2.0 keeps left
  alignment by default and offers justification as an explicit preference.
- **Horizontal space**: `Istituto` turns the page into a full-width three-column
  workspace (info rail / reading card / section outline), while `Anfiteatro`
  goes further and makes every section a full-width two-page spread with a
  sticky summary page on the left and the detailed content scrolling on the
  right. `Officina 2.0` also widens its reading area and text compared to 1.0.

## Structure

```text
dispense/options/
├── 01-atlante/          Astro project
├── 02-bento/            Vite + React project
├── 03-focus/            Vite + Svelte project
├── 04-quaderno/         Vite + Vue project
├── 05-officina/         Vite + vanilla TypeScript project
├── 06-atlante-2/        Astro project (2.0)
├── 07-focus-2/          Vite + Svelte project (2.0)
├── 08-officina-2/       Vite + vanilla TypeScript project (2.0)
├── 09-istituto/         Vite + React project (blend, wide 3 columns)
├── 10-trattato/         Vite + vanilla TypeScript project (LaTeX, justified)
├── 11-anfiteatro/       Vite + vanilla TypeScript project (full-width spreads)
├── 12-atlante-tecnico/  Astro project (child of Atlante + Officina)
├── 13-officina-editoriale/ Vite + vanilla TypeScript project (child of Officina + Atlante)
├── 14-notturno/         Astro project (dark child of Atlante + Officina)
├── 15-atlante-fullscreen/ Astro project (fullscreen Atlante)
├── 16-officina-fullscreen/ Vite + vanilla TypeScript project (fullscreen Officina)
├── 17-officina-3/       Vite + vanilla TypeScript project (Officina 3.0, lettura facilitata)
├── 18-officina-mappa/   Vite + vanilla TypeScript project (mappa concettuale, Python idiomatico)
├── 19-officina-dashboard/ Vite + vanilla TypeScript project (dashboard main site in stile Officina 3.0)
├── orchestrator/
│   ├── start.mjs        starts all sites + gallery server (port 4000)
│   └── public/          gallery landing page (HTML/CSS/JS + fonts)
├── scripts/
│   └── build-content.mjs  MDX -> normalized JSON for all variants
└── shared/
    └── content.json     generated, copied into each app at src/data/
```

Each variant owns its dependencies, config and styles. Run one individually:

```sh
cd options/09-istituto
bun run dev        # http://localhost:4109/
bun run build      # production build in dist/
```

## Content pipeline

`scripts/build-content.mjs` parses the MDX in `../src/content/docs` with
remark/unified (MDX + GFM + math), then emits one semantic JSON tree plus the
`editions` registry used by every navbar version switcher:

- modules → sections (`##`) → lead blocks → subsections (`###`) → blocks;
- `<Collapse>` becomes a nested `collapse` block (`plain`/`boxed`), keeping its
  markdown body as blocks;
- code blocks stay structured (`lang`, `code`) so each app highlights them with
  its own theme via `highlight.js`;
- inline math and display math are rendered with KaTeX at build time; compact
  single-line `$$...$$` equations are expanded so remark-math treats them as
  display math;
- callouts keep their tone (`note`, `idea`, `warn`, `info`, `example`, `quote`)
  and label extracted from a leading bold marker;
- images, tables, headings, lists and prose stay as safe HTML strings.

Re-run it after editing content:

```sh
node options/scripts/build-content.mjs      # from dispense/
```

or simply restart the orchestrator, which always rebuilds and syncs it.
