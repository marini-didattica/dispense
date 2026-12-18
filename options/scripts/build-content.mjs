#!/usr/bin/env node
/**
 * Compile the MDX study notes in ../../src/content/docs into one normalized
 * JSON document consumed by all the showcase variants.
 *
 * The output keeps a semantic structure (sections -> subsections -> blocks,
 * with collapses as nested blocks) so every frontend can invent its own
 * presentation without re-parsing MDX.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { toString as mdastToString } from 'mdast-util-to-string';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import YAML from 'yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const optionsDir = path.resolve(__dirname, '..');
const dispenseDir = path.resolve(optionsDir, '..');
const docsDir = path.join(dispenseDir, 'src/content/docs');

const TRACKS = [
  { slug: 'prime', label: 'Prime' },
  { slug: 'seconde', label: 'Seconde' },
  { slug: 'olimpiadi', label: 'Olimpiadi' },
  { slug: 'extra', label: 'Extra' },
];
const TRACK_ORDER = Object.fromEntries(TRACKS.map((track, index) => [track.slug, index]));

const SITE = {
  name: 'Marini didattica',
  description: 'Dispense e appunti delle lezioni, in formato consultabile e ricercabile.',
};

/**
 * Every edition runs as its own local dev server so the navbar version
 * switcher can hop between designs while keeping the current module/URL.
 */
const EDITIONS = [
  { id: '01-atlante', name: 'Atlante', version: '1.0', group: 'base', port: 4101, stack: 'Astro', tagline: 'Editoriale' },
  { id: '02-bento', name: 'Bento', version: '1.0', group: 'base', port: 4102, stack: 'React', tagline: 'Modulare' },
  { id: '03-focus', name: 'Focus', version: '1.0', group: 'base', port: 4103, stack: 'Svelte', tagline: 'Accessibile' },
  { id: '04-quaderno', name: 'Quaderno', version: '1.0', group: 'base', port: 4104, stack: 'Vue', tagline: 'Cartaceo' },
  { id: '05-officina', name: 'Officina', version: '1.0', group: 'base', port: 4105, stack: 'TypeScript', tagline: 'Tecnico' },
  { id: '06-atlante-2', name: 'Atlante', version: '2.0', group: 'v2', port: 4106, stack: 'Astro', tagline: 'Editoriale rigoroso' },
  { id: '07-focus-2', name: 'Focus', version: '2.0', group: 'v2', port: 4107, stack: 'Svelte', tagline: 'Accessibile e sobrio' },
  { id: '08-officina-2', name: 'Officina', version: '2.0', group: 'v2', port: 4108, stack: 'TypeScript', tagline: 'Tecnico rifinito' },
  { id: '09-istituto', name: 'Istituto', version: '1.0', group: 'new', port: 4109, stack: 'React', tagline: 'Tecnico-editoriale' },
  { id: '10-trattato', name: 'Trattato', version: '1.0', group: 'new', port: 4110, stack: 'TypeScript', tagline: 'Tipografico' },
  { id: '11-anfiteatro', name: 'Anfiteatro', version: '1.0', group: 'new', port: 4111, stack: 'TypeScript', tagline: 'Ampio orizzonte' },
  { id: '12-atlante-tecnico', name: 'Atlante Tecnico', version: '1.0', group: 'family', port: 4112, stack: 'Astro', tagline: 'Tecnico e leggibile' },
  { id: '13-officina-editoriale', name: 'Officina Editoriale', version: '1.0', group: 'family', port: 4113, stack: 'TypeScript', tagline: 'Tecnica, su carta' },
  { id: '14-notturno', name: 'Notturno', version: '1.0', group: 'family', port: 4114, stack: 'Astro', tagline: 'Atlante in notturna' },
  { id: '15-atlante-fullscreen', name: 'Atlante Fullscreen', version: '1.0', group: 'full', port: 4115, stack: 'Astro', tagline: 'Schermo intero' },
  { id: '16-officina-fullscreen', name: 'Officina Fullscreen', version: '1.0', group: 'full', port: 4116, stack: 'TypeScript', tagline: 'Schermo intero' },
  { id: '17-officina-3', name: 'Officina 3.0', version: '3.0', group: 'v3', port: 4117, stack: 'TypeScript', tagline: 'Tecnico essenziale' },
  { id: '18-officina-mappa', name: 'Officina Mappa', version: '3.0', group: 'v3', port: 4118, stack: 'TypeScript', tagline: 'Mappa concettuale' },
];

const mdxParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkMdx);
const mdastParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

const htmlPipeline = unified()
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeKatex, { strict: false, throwOnError: false })
  .use(rehypeStringify);

function renderNodesToHtml(nodes) {
  if (!nodes || nodes.length === 0) return '';
  const root = { type: 'root', children: nodes };
  const hast = htmlPipeline.runSync(root);
  return String(htmlPipeline.stringify(hast));
}

function renderInlineChildren(children) {
  const html = renderNodesToHtml([{ type: 'paragraph', children }]);
  return html.replace(/^<p>/, '').replace(/<\/p>\s*$/, '');
}

function renderInlineMarkdown(text) {
  const tree = mdastParser.parse(text);
  const paragraph = tree.children[0];
  if (!paragraph || paragraph.type !== 'paragraph') return escapeHtml(text);
  return renderInlineChildren(paragraph.children);
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function parseFrontmatter(raw) {
  if (!raw.startsWith('---')) return { data: {}, body: raw };
  const end = raw.indexOf('\n---', 3);
  if (end === -1) return { data: {}, body: raw };
  const fm = raw.slice(3, end).trim();
  const bodyStart = raw.indexOf('\n', end + 4);
  const body = bodyStart === -1 ? '' : raw.slice(bodyStart + 1);
  return { data: YAML.parse(fm) ?? {}, body };
}

function classifyCallout(label) {
  if (!label) return 'quote';
  const value = label.toLowerCase();
  if (/^n\.?\s*b\b/.test(value) || value.includes('nota bene')) return 'note';
  if (value.includes('attenzione') || value.includes('errore')) return 'warn';
  if (value.includes('complessit')) return 'info';
  if (value.includes('esempio') || value.includes('esempi')) return 'example';
  if (
    value.includes('idea') ||
    value.includes('domanda') ||
    value.includes('rifletti') ||
    value.includes('sintesi') ||
    value.includes('non è un algoritmo') ||
    value.includes('sovrapposizione')
  ) {
    return 'idea';
  }
  return 'quote';
}

function getJsxAttr(node, name) {
  for (const attr of node.attributes ?? []) {
    if (attr.type !== 'mdxJsxAttribute' || attr.name !== name) continue;
    if (attr.value === null) return true;
    if (typeof attr.value === 'string') return attr.value;
    if (attr.value && typeof attr.value === 'object' && 'value' in attr.value) {
      return String(attr.value.value).replace(/^["']|["']$/g, '');
    }
  }
  return undefined;
}

function createConverter(slugger) {
  function convertBlocks(nodes) {
    const blocks = [];
    for (const node of nodes ?? []) {
      if (!node) continue;
      if (node.type === 'text' && !String(node.value).trim()) continue;
      if (node.type === 'heading') {
        const text = mdastToString(node).trim();
        blocks.push({
          type: 'heading',
          depth: node.depth,
          id: slugger.slug(text),
          title: text,
          titleHtml: renderInlineChildren(node.children),
        });
        continue;
      }
      if (node.type === 'code') {
        blocks.push({
          type: 'code',
          lang: node.lang || 'text',
          code: node.value,
        });
        continue;
      }
      if (node.type === 'mdxJsxFlowElement' && node.name === 'Collapse') {
        const rawTitle = getJsxAttr(node, 'title');
        const title = typeof rawTitle === 'string' ? rawTitle : 'Approfondimento';
        const variant = getJsxAttr(node, 'variant') === 'plain' ? 'plain' : 'boxed';
        const open = getJsxAttr(node, 'open') === true;
        blocks.push({
          type: 'collapse',
          title,
          titleHtml: renderInlineMarkdown(title),
          variant,
          open,
          blocks: convertBlocks(node.children),
        });
        continue;
      }
      if (node.type === 'mdxJsxFlowElement') {
        // Unknown JSX wrapper: keep its inner content.
        blocks.push(...convertBlocks(node.children));
        continue;
      }
      if (node.type === 'blockquote') {
        const children = [...(node.children ?? [])];
        let label = null;
        const first = children[0];
        if (first && first.type === 'paragraph' && first.children?.[0]?.type === 'strong') {
          label = mdastToString(first.children[0]).trim();
          const rest = first.children.slice(1);
          if (rest.length > 0 && rest[0].type === 'text') {
            rest[0] = { ...rest[0], value: String(rest[0].value).replace(/^\s+/, '') };
            if (!rest[0].value) rest.shift();
          }
          if (rest.length === 0) children.shift();
          else children[0] = { ...first, children: rest };
        }
        blocks.push({
          type: 'callout',
          label,
          labelHtml: label ? renderInlineMarkdown(label) : null,
          tone: classifyCallout(label),
          html: renderNodesToHtml(children),
        });
        continue;
      }
      if (node.type === 'paragraph') {
        const meaningful = (node.children ?? []).filter(
          (child) => !(child.type === 'text' && !String(child.value).trim()),
        );
        if (
          meaningful.length === 1 &&
          meaningful[0].type === 'image'
        ) {
          const image = meaningful[0];
          blocks.push({
            type: 'image',
            src: image.url,
            alt: image.alt ?? '',
            title: image.title ?? null,
          });
          continue;
        }
      }
      if (node.type === 'table') {
        blocks.push({
          type: 'table',
          html: `<div class="table-wrap">${renderNodesToHtml([node])}</div>`,
        });
        continue;
      }
      // Lists, paragraphs, thematic breaks, html-free nodes, etc.
      const html = renderNodesToHtml([node]);
      if (html.trim()) blocks.push({ type: 'prose', html });
    }
    return blocks;
  }

  return convertBlocks;
}

/**
 * remark-math only recognises display math when the opening and closing `$$`
 * sit on their own lines. The source decks use the compact single-line form
 * `$$ ... $$`; expand those lines (outside fenced code) before parsing.
 */
function normalizeDisplayMath(body) {
  const lines = body.split('\n');
  const output = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      output.push(line);
      continue;
    }
    if (!inFence) {
      const match = line.match(/^(\s*)\$\$(.+?)\$\$\s*$/);
      if (match) {
        output.push(`${match[1]}$$`, `${match[1]}${match[2].trim()}`, `${match[1]}$$`);
        continue;
      }
    }
    output.push(line);
  }
  return output.join('\n');
}

function parseModule(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const relative = path.relative(docsDir, filePath).replaceAll(path.sep, '/');
  const id = relative.replace(/\.mdx$/i, '');
  const tree = mdxParser.parse(normalizeDisplayMath(body));
  const slugger = new GithubSlugger();
  const convertBlocks = createConverter(slugger);

  const sections = [];
  const preamble = [];
  let currentSection = null;
  let currentGroup = null;
  let sectionSlugger = new GithubSlugger();
  let detailCount = 0;

  function convertSingleBlock(node) {
    if (node.type === 'mdxJsxFlowElement' && node.name === 'Collapse') {
      const list = convertBlocks([node]);
      return list[0];
    }
    const list = convertBlocks([node]);
    return list;
  }

  function countCollapses(blocks) {
    let count = 0;
    for (const block of blocks) {
      if (block.type === 'collapse') {
        count += 1 + countCollapses(block.blocks);
      }
    }
    return count;
  }

  function countSubsections(section) {
    return section.groups.length;
  }

  for (const node of tree.children ?? []) {
    if (node.type === 'text' && !String(node.value).trim()) continue;

    if (node.type === 'heading' && node.depth === 2) {
      const text = mdastToString(node).trim();
      const number = String(sections.length + 1).padStart(2, '0');
      currentSection = {
        id: sectionSlugger.slug(text),
        number,
        index: sections.length + 1,
        title: text,
        titleHtml: renderInlineChildren(node.children),
        lead: [],
        groups: [],
      };
      sections.push(currentSection);
      currentGroup = null;
      continue;
    }

    if (node.type === 'heading' && node.depth === 3 && currentSection) {
      const text = mdastToString(node).trim();
      currentGroup = {
        id: sectionSlugger.slug(text),
        number: `${currentSection.index}.${currentSection.groups.length + 1}`,
        title: text,
        titleHtml: renderInlineChildren(node.children),
        blocks: [],
      };
      currentSection.groups.push(currentGroup);
      continue;
    }

    const converted = convertSingleBlock(node);
    if (!converted) continue;
    // convertSingleBlock may return an array for non-collapse flow wrappers
    const items = Array.isArray(converted) ? converted : [converted];
    for (const block of items) {
      if (!currentSection) {
        preamble.push(block);
      } else if (currentGroup) {
        currentGroup.blocks.push(block);
      } else {
        currentSection.lead.push(block);
      }
    }
  }

  // Recount collapses across all content.
  detailCount = 0;
  for (const section of sections) {
    detailCount += countCollapses(section.lead);
    for (const group of section.groups) detailCount += countCollapses(group.blocks);
  }
  detailCount += countCollapses(preamble);

  // Plain-text word count for reading time.
  const plain = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/[#>*_`|\-]/g, ' ');
  const words = plain.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.round(words / 180));

  return {
    id,
    slug: id.split('/').pop(),
    track: data.track,
    title: data.title,
    order: data.order,
    summary: data.summary,
    hasSections: sections.length > 0,
    sections,
    preamble,
    stats: {
      sections: sections.length,
      subsections: sections.reduce((total, section) => total + countSubsections(section), 0),
      details: detailCount,
      words,
      readTime,
    },
  };
}

function walkMdx(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walkMdx(full));
    else if (entry.name.endsWith('.mdx')) result.push(full);
  }
  return result;
}

function main() {
  const files = walkMdx(docsDir).sort();
  const modules = files
    .map(parseModule)
    .filter((module) => module.track && TRACK_ORDER[module.track] !== undefined)
    .sort((a, b) => {
      const trackDelta = TRACK_ORDER[a.track] - TRACK_ORDER[b.track];
      return trackDelta !== 0 ? trackDelta : (a.order ?? 0) - (b.order ?? 0);
    });

  const payload = {
    generatedAt: new Date().toISOString(),
    site: SITE,
    tracks: TRACKS,
    editions: EDITIONS,
    modules,
  };

  const sharedDir = path.join(optionsDir, 'shared');
  fs.mkdirSync(sharedDir, { recursive: true });
  const json = JSON.stringify(payload, null, 2);
  fs.writeFileSync(path.join(sharedDir, 'content.json'), json);

  const apps = fs
    .readdirSync(optionsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d\d-/.test(entry.name))
    .map((entry) => entry.name)
    .filter((app) => app !== '19-officina-dashboard');

  for (const app of apps) {
    const appDir = path.join(optionsDir, app);
    const dataDir = path.join(appDir, 'src/data');
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(path.join(dataDir, 'content.json'), json);

    const sourceImages = path.join(dispenseDir, 'public/vscode-web');
    if (fs.existsSync(sourceImages)) {
      const targetImages = path.join(appDir, 'public/vscode-web');
      fs.mkdirSync(path.dirname(targetImages), { recursive: true });
      fs.cpSync(sourceImages, targetImages, { recursive: true });
    }
    console.log(`synced content -> ${app}/src/data/content.json`);
  }

  const totalSections = modules.reduce((n, m) => n + m.stats.sections, 0);
  const totalDetails = modules.reduce((n, m) => n + m.stats.details, 0);
  console.log(
    `built ${modules.length} modules, ${totalSections} sections, ${totalDetails} details (${(json.length / 1024).toFixed(0)} KB)`,
  );
}

main();
