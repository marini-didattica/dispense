import { ChevronDown, Layers } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { content } from '../lib/content';

const GROUPS = [
  { id: 'v3', label: 'Versioni 3.0' },
  { id: 'v2', label: 'Versioni 2.0' },
  { id: 'family', label: 'Figli di Atlante e Officina' },
  { id: 'full', label: 'Fullscreen' },
  { id: 'new', label: 'Primi esperimenti' },
  { id: 'base', label: 'Edizioni 1.0' },
] as const;

export function editionUrl(port: number): string {
  const host = window.location.hostname || 'localhost';
  return `${window.location.protocol}//${host}:${port}${window.location.pathname}${window.location.search}${window.location.hash}`;
}

export default function VersionMenu() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      const menu = detailsRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && detailsRef.current?.open) detailsRef.current.open = false;
    }
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocumentClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <details className="version-menu" ref={detailsRef}>
      <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
        <Layers size={15} />
        <span className="vm-label">Versioni</span>
        <ChevronDown size={13} className="vm-chevron" />
      </summary>
      <div className="version-panel">
        {GROUPS.map((group) => {
          const editions = content.editions.filter((edition) => edition.group === group.id);
          if (editions.length === 0) return null;
          return (
            <div className="version-group" key={group.id}>
              <p className="version-group-label">{group.label}</p>
              {editions.map((edition) => {
                const current = window.location.port === String(edition.port);
                return (
                  <a
                    key={edition.id}
                    className={`version-item${current ? ' is-current' : ''}`}
                    href={editionUrl(edition.port)}
                    onMouseDown={(event) => {
                      event.currentTarget.href = editionUrl(edition.port);
                    }}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      window.location.href = editionUrl(edition.port);
                    }}
                  >
                    <span className="version-item-main">
                      <strong>{edition.name}</strong>
                      <small>{edition.version}</small>
                    </span>
                    <span className="version-item-tag">{edition.tagline}</span>
                    <span className="version-now">attuale</span>
                  </a>
                );
              })}
            </div>
          );
        })}
      </div>
    </details>
  );
}
