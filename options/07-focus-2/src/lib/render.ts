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

const ICONS: Record<string, string> = {
  note: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg>',
  idea: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.8 19.2A1 1 0 0 0 3.7 20.7h16.6a1 1 0 0 0 .9-1.5L12 3z"/><path d="M12 9v5M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="m7 14 4-4 3 3 5-6"/></svg>',
  example: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>',
  quote: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h5v6H4v-5a7 7 0 0 1 5-6M15 11h5v6h-6v-5a7 7 0 0 1 5-6"/></svg>',
};

function renderCode(block: Block): string {
  const lang = block.lang ?? 'text';
  const label = LANG_LABELS[lang] ?? lang;
  const code = block.code ?? '';
  const highlighted = highlight(code, lang);
  return `<figure class="f-block f-block--code f-code">
    <figcaption class="f-code-head">
      <span class="f-code-lang"><span class="f-code-dot" aria-hidden="true"></span>${escapeHtml(label)}</span>
      <button type="button" class="f-copy" data-copy-code aria-label="Copia il codice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
        <span>Copia</span>
      </button>
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function renderCallout(block: Block): string {
  const tone = block.tone ?? 'quote';
  const icon = ICONS[tone] ?? ICONS.quote;
  const label = block.labelHtml ?? (tone === 'quote' ? 'Nota' : 'In breve');
  return `<aside class="f-block f-block--callout f-callout f-callout--${tone}">
    <div class="f-callout-head">
      <span class="f-callout-icon">${icon}</span>
      <span class="f-callout-label">${label}</span>
    </div>
    <div class="f-callout-body">${block.html ?? ''}</div>
  </aside>`;
}

function renderCollapse(block: Block): string {
  const variant = block.variant === 'boxed' ? 'boxed' : 'plain';
  return `<details class="f-block f-block--collapse f-detail f-detail--${variant}"${block.open ? ' open' : ''}>
    <summary class="f-detail-summary">
      <span class="f-detail-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
      </span>
      <span class="f-detail-text">
        <span class="f-detail-kicker">Approfondimento</span>
        <span class="f-detail-title">${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      </span>
      <span class="f-detail-state" aria-hidden="true">
        <span class="f-state-open">Apri</span>
        <span class="f-state-close">Chiudi</span>
      </span>
    </summary>
    <div class="f-detail-body">${renderBlocks(block.blocks ?? [])}</div>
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
      return `<div class="f-block f-block--table">${block.html ?? ''}</div>`;
    case 'image':
      return `<figure class="f-block f-block--image f-figure">
        <img src="${escapeHtml(block.src ?? '')}" alt="${escapeHtml(block.alt ?? '')}" loading="lazy" />
        ${block.alt ? `<figcaption>${escapeHtml(block.alt)}</figcaption>` : ''}
      </figure>`;
    case 'heading':
      return `<h4 class="f-block f-block--heading f-subheading"${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>
        <span class="f-subheading-mark" aria-hidden="true"></span>
        <span>${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      </h4>`;
    default:
      return `<div class="f-block f-block--prose">${block.html ?? ''}</div>`;
  }
}

export function renderBlocks(blocks: Block[]): string {
  return blocks.map(renderBlock).join('\n');
}
