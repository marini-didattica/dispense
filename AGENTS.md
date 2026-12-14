# AGENTS.md

This repository is the long-form documentation counterpart of the Slidev decks
in `../slides`. The visual language comes from `../marini-didattica.github.io`.

## Architecture

- Astro 7 + MDX + Svelte 5 islands + Tailwind 4.
- One content entry per deck in `src/content/docs/<track>/<deck>.mdx`.
- `src/content.config.ts` is the single source of truth for frontmatter.
- `src/pages/[...path].astro` renders the collection entries.
- `src/layouts/DocsLayout.astro` provides the sticky left outline and article
  shell.
- `src/components/Outline.svelte` builds the collapsible heading tree.
- `src/components/Collapse.astro` is the allowed disclosure component.

## Content rules

- Use `##` for a slide topic/section and `###` for its subsections. Do not add
  `#` headings: the module title is rendered by the layout from frontmatter.
- Quote frontmatter strings that contain a colon (`:`), e.g.
  `summary: "Un programma completo: ..."`.
- Keep the original Italian prose. Convert slide punctuation to normal prose,
  but do not rewrite explanations or invent content.
- Remove Slidev frontmatter, `---` slide separators, layout directives
  (`layout:`, `::left::`, `::right::`, `::bottom::`), presentational wrappers
  (`<div>`, `<span>`, badges) and author/presentation metadata.
- Use Markdown lists, tables, blockquotes and fenced code blocks. Convert HTML
  tables to Markdown tables.
- Keep math written as `$...$` / `$$...$$`; KaTeX is configured.
- Use `<Collapse title="...">...</Collapse>` only for genuinely optional
  material. Do not wrap every section in a disclosure.
- No arbitrary JSX, imports, raw HTML or per-deck JavaScript.

## Porting status

- Presentation-only interactive components are intentionally deferred:
  `ListTracker`, `ClicksSlider`, `Counter`, `v-switch`, SVG/visualization
  diagrams and the algorithm displays.
- Exercise sections and exercise-only decks are deferred. For an exercise-only
  deck keep a short placeholder page; do not port the exercises now.
- Images and other assets copied from a deck go under `public/` and are
  referenced with a root-relative URL such as `/vscode-web/01.png`.

## Workflow

1. Read the target Slidev deck(s) under `../slides/src/<track>/<deck>/`.
2. Write the MDX entry with the frontmatter from the task.
3. Run `bun run build` in this repository.
4. Do not commit; the parent agent reviews and creates the commits.
