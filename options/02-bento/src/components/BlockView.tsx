import {
  AlertTriangle,
  Braces,
  Check,
  Code2,
  Copy,
  Info,
  Lightbulb,
  Plus,
  Quote,
  Sigma,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Block } from '../lib/content';
import { highlightCode, langLabel } from '../lib/highlight';

const CALLOUT_ICONS: Record<string, typeof Info> = {
  note: Info,
  idea: Lightbulb,
  warn: AlertTriangle,
  info: Sigma,
  example: Braces,
  quote: Quote,
};

function CodeBlock({ block }: { block: Block }) {
  const lang = block.lang ?? 'text';
  const code = block.code ?? '';
  const html = useMemo(() => highlightCode(code, lang), [code, lang]);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable — ignore.
    }
  }

  return (
    <figure className="code-card">
      <figcaption className="code-head">
        <span className="code-lang">
          <Code2 size={13} />
          {langLabel(lang)}
        </span>
        <button type="button" className="copy-btn" onClick={copy} aria-label="Copia il codice">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copiato!' : 'Copia'}
        </button>
      </figcaption>
      <pre tabIndex={0}>
        <code
          className={`hljs language-${lang}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
    </figure>
  );
}

function Callout({ block }: { block: Block }) {
  const tone = block.tone ?? 'quote';
  const Icon = CALLOUT_ICONS[tone] ?? Quote;
  const label =
    block.labelHtml ?? (tone === 'quote' ? 'Nota' : 'In sintesi');
  return (
    <aside className={`callout callout--${tone}`}>
      <div className="callout-head">
        <span className="callout-icon">
          <Icon size={15} strokeWidth={2.4} />
        </span>
        <span className="callout-label" dangerouslySetInnerHTML={{ __html: label }} />
      </div>
      <div className="callout-body" dangerouslySetInnerHTML={{ __html: block.html ?? '' }} />
    </aside>
  );
}

function Collapse({ block }: { block: Block }) {
  return (
    <details className={`bento-detail bento-detail--${block.variant}`} open={block.open || undefined}>
      <summary>
        <span className="detail-icon" aria-hidden="true">
          <Plus size={15} strokeWidth={2.8} />
        </span>
        <span className="detail-titles">
          <span className="detail-tag">Approfondimento</span>
          <span
            className="detail-title"
            dangerouslySetInnerHTML={{ __html: block.titleHtml ?? block.title ?? '' }}
          />
        </span>
        <span className="detail-toggle" aria-hidden="true">
          <span className="toggle-open">Apri</span>
          <span className="toggle-close">Chiudi</span>
        </span>
      </summary>
      <div className="detail-content">
        <BlockList blocks={block.blocks ?? []} />
      </div>
    </details>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'code':
      return <CodeBlock block={block} />;
    case 'callout':
      return <Callout block={block} />;
    case 'collapse':
      return <Collapse block={block} />;
    case 'table':
      return (
        <div className="prose-block table-block" dangerouslySetInnerHTML={{ __html: block.html ?? '' }} />
      );
    case 'image':
      return (
        <figure className="doc-figure">
          <img src={block.src} alt={block.alt ?? ''} loading="lazy" />
          {block.alt && <figcaption>{block.alt}</figcaption>}
        </figure>
      );
    case 'heading':
      return (
        <h4 className="bento-subheading" id={block.id}>
          <span className="subheading-bullet" aria-hidden="true" />
          <span dangerouslySetInnerHTML={{ __html: block.titleHtml ?? block.title ?? '' }} />
        </h4>
      );
    default:
      return <div className="prose-block" dangerouslySetInnerHTML={{ __html: block.html ?? '' }} />;
  }
}

export function BlockList({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <BlockView key={`${block.type}-${block.id ?? index}`} block={block} />
      ))}
    </>
  );
}
