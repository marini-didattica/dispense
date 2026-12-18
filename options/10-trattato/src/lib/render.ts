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
  return `<figure class="t-block t-code">
    <figcaption class="t-code-head">
      <span class="t-code-lang">${escapeHtml(label)}</span>
      <button type="button" class="t-copy" data-copy-code aria-label="Copia il codice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
        <span class="t-copy-label">Copia</span>
      </button>
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function renderCallout(block: Block): string {
  const tone = block.tone ?? 'quote';
  const label = block.labelHtml ?? (tone === 'quote' ? 'Nota' : 'In sintesi');
  return `<aside class="t-block t-callout t-callout--${tone}">
    <div class="t-callout-head"><span class="t-callout-label">${label}</span></div>
    <div class="t-callout-body">${block.html ?? ''}</div>
  </aside>`;
}

function renderCollapse(block: Block): string {
  const variant = block.variant === 'boxed' ? 'boxed' : 'plain';
  return `<details class="t-block t-detail t-detail--${variant}"${block.open ? ' open' : ''}>
    <summary class="t-detail-summary">
      <span class="t-detail-mark" aria-hidden="true"><span class="t-mark-open">+</span><span class="t-mark-close">−</span></span>
      <span class="t-detail-title">${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      <span class="t-detail-state" aria-hidden="true">
        <span class="t-state-open">Apri</span>
        <span class="t-state-close">Chiudi</span>
      </span>
    </summary>
    <div class="t-detail-body">${renderBlocks(block.blocks ?? [])}</div>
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
      return `<div class="t-block t-table">${block.html ?? ''}</div>`;
    case 'image':
      return `<figure class="t-block t-figure">
        <img src="${escapeHtml(block.src ?? '')}" alt="${escapeHtml(block.alt ?? '')}" loading="lazy" />
        ${block.alt ? `<figcaption>${escapeHtml(block.alt)}</figcaption>` : ''}
      </figure>`;
    case 'heading':
      return `<h4 class="t-block t-subheading"${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>${block.titleHtml ?? escapeHtml(block.title ?? '')}</h4>`;
    default:
      return `<div class="t-block t-prose">${block.html ?? ''}</div>`;
  }
}

export function renderBlocks(blocks: Block[]): string {
  return blocks.map(renderBlock).join('\n');
}
