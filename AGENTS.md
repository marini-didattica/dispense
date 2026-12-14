# AGENTS.md

This repository is the long-form documentation counterpart of the Slidev decks
in `../slides`. The visual language comes from `../marini-didattica.github.io`.

## Architecture

- Astro 7 + MDX + Svelte 5 islands + Tailwind 4.
- One content entry per deck in `src/content/docs/<track>/<deck>.mdx`.
- `src/content.config.ts` is the single source of truth for frontmatter.
- `src/pages/[...path].astro` renders the collection entries.
- `src/utils/rehype-doc-sections.mjs` wraps each top-level `##` section so the
  layout can show one section at a time.
- `src/layouts/DocsLayout.astro` provides the left section navigation and
  article shell; `src/components/SectionNav.astro` renders the collapsible
  `##` → `###` → `####` heading tree.
- Only one main section (`##`) is visible at a time; the reader switches
  sections from the left bar, while subsection links open their collapsed
  detail block and scroll to the heading.
- `src/components/Collapse.astro` is the disclosure component used for all
  detailed explanations. It supports a default boxed card and
  `variant="plain"` for content that should read like normal page text when
  expanded.
- Code blocks use Astro Expressive Code with Catppuccin Latte/Mocha, selected
  via the `data-theme` attribute on `<html>`.

## Content structure

The content is a compact study outline, **not** a transcript of the slides.

- Each module must have **3–6 main sections** (`##`), grouped by concept. Never
  use one section per slide and never exceed ~7 sections.
- Start immediately after the frontmatter with the first `##` section. There
  must be no preamble, tagline or content before the first `##`.
- At the top of each section show only the essential idea:
  - a short lead paragraph (1–2 sentences), and/or
  - a short bullet list of 2–5 key points.
  Keep this visible layer crisp, scannable and almost code-free.
- Below that lead, group the details under 2–4 `###` subsection headings in a
  clear linear order. The left bar renders `##`, `###` and `####` as a
  collapsible tree, so subsection titles must be meaningful and follow the
  reading order.
- Put the detailed material inside `<Collapse title="...">...</Collapse>`
  blocks:
  - explanations, worked examples, derivations, edge cases, tables and code;
  - typically 2–5 collapses per section, with meaningful Italian titles;
  - collapse contents may use paragraphs, lists, tables, blockquotes, code
    blocks and `####` sub-subsection headings for genuinely distinct parts
    (for example example, edge cases, complexity). Do not add a heading for
    every paragraph.
- Two collapse variants are available:
  - default (`boxed`): card-like detail block, used for examples, tables, code
    samples, reference material and side notes;
  - `variant="plain"`: the summary is a lightweight disclosure line and the
    expanded body reads like normal top-level content. Use it for blocks that
    carry the main explanation forward.
  Choose the variant deliberately, keeping the top layer linear and grouped.
- Preserve the substantive didactic content already ported into the module,
  but reorganize it conceptually and move details into the collapses. Condense
  verbose slide-style prose when it makes the outline clearer; do not invent
  facts or drop important concepts.
- Maintain the `##` → `###` → `####` hierarchy clearly in the MDX source
  itself.

## Authoring rules

- Quote frontmatter strings that contain a colon (`:`), e.g.
  `summary: "Un programma completo: ..."`.
- Keep the original Italian prose and terminology. Convert slide punctuation to
  normal prose.
- Do not include Slidev frontmatter, `---` slide separators, layout directives
  (`layout:`, `::left::`, `::right::`, `::bottom::`), presentational wrappers
  (`<div>`, `<span>`, badges) or author/presentation metadata.
- Use Markdown lists, tables, blockquotes and fenced code blocks. Convert HTML
  tables to Markdown tables.
- Keep math written as `$...$` / `$$...$$`; KaTeX is configured.
- Only `<Collapse title="...">...</Collapse>` is allowed as JSX. No imports,
  raw HTML or per-deck JavaScript.
- In MDX, raw `{`, `}` or `<` in prose can break parsing: wrap code fragments
  in backticks or escape them.

## Porting status

- Presentation-only interactive components are intentionally deferred:
  `ListTracker`, `ClicksSlider`, `Counter`, `v-switch`, SVG/visualization
  diagrams and the algorithm displays.
- Exercise sections and exercise-only decks are deferred. For an exercise-only
  deck keep a short placeholder page; do not port the exercises now.
- Images and other assets copied from a deck go under `public/` and are
  referenced with a root-relative URL such as `/vscode-web/01.png`.

## Workflow

1. Read the current module MDX and the original Slidev deck if something is
   unclear.
2. Rewrite the MDX entry following the content structure above.
3. Run `bun run build` in this repository.
4. Do not commit; the parent agent reviews and creates the commits.
