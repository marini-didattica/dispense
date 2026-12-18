import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import python from 'highlight.js/lib/languages/python';
import type { Block } from './content';

hljs.registerLanguage('python', python);
hljs.registerLanguage('cpp', cpp);

const LANG_LABELS: Record<string, string> = {
  python: 'Python',
  cpp: 'C++',
  text: 'Testo',
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function highlight(code: string, lang: string): string {
  if (lang === 'python' || lang === 'cpp') {
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return escapeHtml(code);
    }
  }
  return escapeHtml(code);
}

function renderCode(block: Block): string {
  const lang = block.lang ?? 'text';
  const label = LANG_LABELS[lang] ?? lang;
  const code = block.code ?? '';
  const highlighted = highlight(code, lang);
  return `<figure class="a-block a-code">
    <figcaption class="a-code-head">
      <span class="a-code-lang">${escapeHtml(label)}</span>
      <button type="button" class="a-copy" data-copy-code aria-label="Copia il codice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
        <span class="a-copy-label">Copia</span>
      </button>
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function renderCallout(block: Block): string {
  const tone = block.tone ?? 'quote';
  const label = block.labelHtml ?? (tone === 'quote' ? 'Nota' : 'In sintesi');
  return `<aside class="a-block a-callout a-callout--${tone}">
    <div class="a-callout-head"><span class="a-callout-label">${label}</span></div>
    <div class="a-callout-body">${block.html ?? ''}</div>
  </aside>`;
}

function renderCollapse(block: Block): string {
  const variant = block.variant === 'boxed' ? 'boxed' : 'plain';
  return `<details class="a-block a-detail a-detail--${variant}"${block.open ? ' open' : ''}>
    <summary class="a-detail-summary">
      <span class="a-detail-mark" aria-hidden="true"><span class="a-mark-open">+</span><span class="a-mark-close">−</span></span>
      <span class="a-detail-title">${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      <span class="a-detail-state" aria-hidden="true">
        <span class="a-state-open">Apri</span>
        <span class="a-state-close">Chiudi</span>
      </span>
    </summary>
    <div class="a-detail-body">${renderBlocks(block.blocks ?? [])}</div>
  </details>`;
}

function renderBlock(block: Block): string {
  switch (block.type) {
    case 'code':
      return renderCode(block);
    case 'callout':
      return renderCallout(block);
    case 'collapse':
      return renderCollapse(block);
    case 'table':
      return `<div class="a-block a-table">${block.html ?? ''}</div>`;
    case 'image':
      return `<figure class="a-block a-figure">
        <img src="${escapeHtml(block.src ?? '')}" alt="${escapeHtml(block.alt ?? '')}" loading="lazy" />
        ${block.alt ? `<figcaption>${escapeHtml(block.alt)}</figcaption>` : ''}
      </figure>`;
    case 'heading':
      return `<h4 class="a-block a-subheading"${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>${block.titleHtml ?? escapeHtml(block.title ?? '')}</h4>`;
    default:
      return `<div class="a-block a-prose">${block.html ?? ''}</div>`;
  }
}

export function renderBlocks(blocks: Block[]): string {
  return blocks.map(renderBlock).join('\n');
}
