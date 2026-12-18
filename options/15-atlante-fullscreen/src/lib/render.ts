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
  return `<figure class="code-card">
    <figcaption class="code-head">
      <span class="code-lang"><span class="code-dot" aria-hidden="true"></span>${escapeHtml(label)}</span>
      <button type="button" class="copy-btn" data-copy-code aria-label="Copia il codice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
        <span class="copy-label">Copia</span>
      </button>
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function renderCallout(block: Block): string {
  const tone = block.tone ?? 'quote';
  const icon = ICONS[tone] ?? ICONS.quote;
  const label = block.labelHtml
    ? `<span class="callout-label">${block.labelHtml}</span>`
    : `<span class="callout-label">${tone === 'quote' ? 'Nota' : 'In breve'}</span>`;
  return `<aside class="callout callout--${tone}">
    <div class="callout-head">
      <span class="callout-icon">${icon}</span>
      ${label}
    </div>
    <div class="callout-body">${block.html ?? ''}</div>
  </aside>`;
}

function renderCollapse(block: Block): string {
  const variant = block.variant === 'boxed' ? 'boxed' : 'plain';
  return `<details class="detail detail--${variant}"${block.open ? ' open' : ''}>
    <summary class="detail-summary">
      <span class="detail-badge" aria-hidden="true"><span></span></span>
      <span class="detail-head">
        <span class="detail-kicker">Approfondimento</span>
        <span class="detail-title">${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      </span>
      <span class="detail-state" aria-hidden="true">
        <span class="state-open">Apri</span>
        <span class="state-close">Chiudi</span>
      </span>
    </summary>
    <div class="detail-body">${renderBlocks(block.blocks ?? [])}</div>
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
      return `<div class="table-block">${block.html ?? ''}</div>`;
    case 'image':
      return `<figure class="doc-figure">
        <img src="${escapeHtml(block.src ?? '')}" alt="${escapeHtml(block.alt ?? '')}" loading="lazy" />
        ${block.alt ? `<figcaption>${escapeHtml(block.alt)}</figcaption>` : ''}
      </figure>`;
    case 'heading':
      return `<h4 class="detail-heading"${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>
        <span class="heading-tick" aria-hidden="true"></span>${block.titleHtml ?? escapeHtml(block.title ?? '')}
      </h4>`;
    default:
      return block.html ?? '';
  }
}

export function renderBlocks(blocks: Block[]): string {
  return blocks.map(renderBlock).join('\n');
}

export function renderLead(blocks: Block[]): string {
  const items = blocks.map((block) => `<div class="lead-item">${renderBlock(block)}</div>`).join('\n');
  return `<div class="lead-panel">
    <div class="lead-label"><span class="lead-spark" aria-hidden="true">✦</span> In sintesi</div>
    <div class="lead-content">${items}</div>
  </div>`;
}
