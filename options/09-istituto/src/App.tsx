import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  Layers,
  Library,
  List,
  Moon,
  Sun,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { BlockList } from './components/BlockView';
import JustifyToggle from './components/JustifyToggle';
import VersionMenu from './components/VersionMenu';
import {
  content,
  findModule,
  hueForSection,
  modulesByTrack,
  TRACK_HUES,
  TRACK_LABELS,
  type ModuleEntry,
  type Section,
} from './lib/content';

function hueStyle(hue: number): CSSProperties {
  return { '--hue': hue } as CSSProperties;
}

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function Link({
  href,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}

function ThemeToggle() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    document.documentElement.style.colorScheme = next ? 'dark' : 'light';
    try {
      localStorage.setItem('istituto-theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
      aria-pressed={isDark}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

function Header({ module }: { module?: ModuleEntry }) {
  return (
    <header className="is-header">
      <div className="is-header-inner">
        <Link href="/" className="is-brand">
          <span className="is-brand-mark" aria-hidden="true">
            <Library size={17} />
          </span>
          <span className="is-brand-copy">
            <strong>Marini didattica</strong>
            <small>Istituto · edizione tecnica</small>
          </span>
        </Link>

        {module && (
          <div className="is-crumb">
            <span aria-hidden="true">/</span>
            <span className="is-crumb-track" style={hueStyle(TRACK_HUES[module.track] ?? 255)}>
              {TRACK_LABELS[module.track]}
            </span>
            <span className="is-crumb-title">{module.title}</span>
          </div>
        )}

        <div className="is-actions">
          <VersionMenu />
          <JustifyToggle />
          {module && (
            <Link href="/" className="is-home-link" ariaLabel="Tutti i moduli">
              <ArrowLeft size={15} />
              <span>Tutti i moduli</span>
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

function Home() {
  const groups = modulesByTrack();
  const totalModules = content.modules.length;
  const totalSections = content.modules.reduce((sum, module) => sum + module.stats.sections, 0);
  const totalDetails = content.modules.reduce((sum, module) => sum + module.stats.details, 0);

  return (
    <>
      <Header />
      <main id="contenuto" className="is-home">
        <section className="is-hero">
          <div className="is-hero-copy">
            <p className="is-eyebrow">
              <span aria-hidden="true" /> Marini didattica · Istituto
            </p>
            <h1>
              Capire a fondo,
              <br />
              <span className="is-hl">con ordine.</span>
            </h1>
            <p className="is-hero-sub">{content.site.description}</p>
            <dl className="is-hero-stats" aria-label="Il sito in numeri">
              <div>
                <dt>Moduli</dt>
                <dd>{totalModules}</dd>
              </div>
              <div>
                <dt>Sezioni</dt>
                <dd>{totalSections}</dd>
              </div>
              <div>
                <dt>Approfondimenti</dt>
                <dd>{totalDetails}</dd>
              </div>
            </dl>
          </div>

          <aside className="is-panel" aria-label="Come è organizzata una sezione">
            <div className="is-panel-head">
              <span>LETTURA</span>
              <span>SEZIONE / 01</span>
            </div>
            <div className="is-panel-body">
              <p className="is-panel-title">Come è organizzata ogni sezione</p>
              <ol className="is-panel-list">
                <li>
                  <span className="is-panel-num">01</span>
                  <div>
                    <strong>In sintesi</strong>
                    <p>L&apos;idea chiave, subito leggibile, in apertura.</p>
                  </div>
                </li>
                <li>
                  <span className="is-panel-num">02</span>
                  <div>
                    <strong>Gruppi</strong>
                    <p>La spiegazione passo passo, divisa in blocchi separati.</p>
                  </div>
                </li>
                <li>
                  <span className="is-panel-num">03</span>
                  <div>
                    <strong>Approfondimenti</strong>
                    <p>Esempi, codice e tabelle: si aprono solo quando servono.</p>
                  </div>
                </li>
              </ol>
              <div className="is-panel-foot">
                <span>Testo giustificato on/off</span>
                <span>Una sezione alla volta</span>
              </div>
            </div>
          </aside>
        </section>

        <section id="moduli" className="is-tracks" aria-label="Indice dei moduli">
          <div className="is-tracks-head">
            <h2>Indice dei moduli</h2>
            <p>Seleziona un modulo per aprire il lettore.</p>
          </div>

          {groups.map(({ track, modules }) => (
            <section
              className="is-track"
              key={track.slug}
              aria-labelledby={`is-track-${track.slug}`}
              style={hueStyle(TRACK_HUES[track.slug] ?? 255)}
            >
              <div className="is-track-head">
                <h3 id={`is-track-${track.slug}`}>{track.label}</h3>
                <span className="is-track-rule" aria-hidden="true" />
                <span className="is-track-count">
                  {modules.length} {modules.length === 1 ? 'modulo' : 'moduli'}
                </span>
              </div>
              <div className="is-module-grid">
                {modules.map((module) => (
                  <Link href={`/${module.id}/`} className="is-module-card" key={module.id}>
                    <div className="is-card-top">
                      <span className="is-card-num">
                        {module.hasSections ? String(module.order).padStart(2, '0') : '···'}
                      </span>
                      <span className="is-card-state">
                        {module.hasSections ? 'Modulo' : 'In arrivo'}
                      </span>
                      <span className="is-card-arrow" aria-hidden="true">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                    <h4>{module.title}</h4>
                    <p>{module.summary}</p>
                    <div className="is-card-meta">
                      {module.hasSections ? (
                        <>
                          <span>
                            <Layers size={13} /> {module.stats.sections} sezioni
                          </span>
                          <span>
                            <BookOpen size={13} /> {module.stats.details} approfondimenti
                          </span>
                          <span>
                            <Clock size={13} /> {module.stats.readTime} min
                          </span>
                        </>
                      ) : (
                        <span>Pubblicazione in arrivo</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </section>
      </main>
      <footer className="is-footer">
        <div className="is-footer-inner">
          <span>
            <strong>Marini didattica</strong> · Istituto
          </span>
          <span>
            Edizione <strong>Istituto 1.0</strong> · {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </>
  );
}

function ChapterTabs({
  module,
  activeId,
  onSelect,
  tabsContainerRef,
}: {
  module: ModuleEntry;
  activeId: string;
  onSelect: (id: string) => void;
  tabsContainerRef: RefObject<HTMLDivElement | null>;
}) {
  useEffect(() => {
    const container = tabsContainerRef.current;
    const active = container?.querySelector<HTMLElement>('.is-tab.is-active');
    if (!container || !active) return;
    const target = active.offsetLeft - container.clientWidth / 2 + active.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, target),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [activeId, tabsContainerRef]);

  return (
    <div className="is-tabs-wrap">
      <div className="is-tabs" ref={tabsContainerRef} aria-label="Sezioni del modulo">
        {module.sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              className={`is-tab${isActive ? ' is-active' : ''}`}
              style={hueStyle(hueForSection(section))}
              onClick={() => onSelect(section.id)}
            >
              <span className="is-tab-num">{section.number}</span>
              <span className="is-tab-label" dangerouslySetInnerHTML={{ __html: section.titleHtml }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ModuleReader({ module }: { module: ModuleEntry }) {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 255;

  const initialSectionId = (() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    return module.sections.find((section) => section.id === hash)?.id ?? module.sections[0]?.id ?? '';
  })();

  const [activeId, setActiveId] = useState(initialSectionId);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const shouldScrollRef = useRef(false);
  const tabsContainerRef = useRef<HTMLDivElement | null>(null);

  const activeSection: Section | undefined =
    module.sections.find((section) => section.id === activeId) ?? module.sections[0];
  const activeIndex = activeSection
    ? module.sections.findIndex((section) => section.id === activeSection.id)
    : 0;

  function selectSection(id: string) {
    if (id === activeId) return;
    shouldScrollRef.current = true;
    setActiveId(id);
    window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
  }

  useEffect(() => {
    if (!shouldScrollRef.current) return;
    shouldScrollRef.current = false;
    const element = document.getElementById(activeId);
    element?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [activeId]);

  useEffect(() => {
    setActiveGroupId(activeSection?.groups[0]?.id ?? null);
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-is-group]'));
    if (!('IntersectionObserver' in window) || elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveGroupId((visible[0].target as HTMLElement).dataset.isGroup ?? null);
        }
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: [0, 1] },
    );
    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [activeId, module.id, activeSection]);

  if (!module.hasSections || !activeSection) {
    return (
      <>
        <Header module={module} />
        <main id="contenuto" className="is-module">
          <div className="is-module-head" style={hueStyle(trackHue)}>
            <Link href="/" className="is-back">
              <ArrowLeft size={14} /> Tutti i moduli
            </Link>
            <p className="is-kicker">
              {trackLabel} <span>/</span> Modulo {String(module.order).padStart(2, '0')}
            </p>
            <h1>{module.title}</h1>
            <p className="is-module-summary">{module.summary}</p>
          </div>
          <div className="is-empty">
            <span className="is-empty-tag">In preparazione</span>
            <div className="is-empty-body">
              <BlockList blocks={module.preamble} />
            </div>
            <Link href="/" className="is-btn">
              <ArrowLeft size={15} /> Torna a tutti i moduli
            </Link>
          </div>
        </main>
      </>
    );
  }

  const hue = hueForSection(activeSection);
  const totalLabel = String(module.sections.length).padStart(2, '0');
  const previous = module.sections[activeIndex - 1];
  const next = module.sections[activeIndex + 1];
  const progressPercent = Math.round(((activeIndex + 1) / module.sections.length) * 100);

  return (
    <>
      <Header module={module} />
      <main id="contenuto" className="is-module">
        <header className="is-module-head" style={hueStyle(trackHue)}>
          <Link href="/" className="is-back">
            <ArrowLeft size={14} /> Tutti i moduli
          </Link>
          <p className="is-kicker">
            {trackLabel} <span>/</span> Modulo {String(module.order).padStart(2, '0')}
          </p>
          <h1>{module.title}</h1>
          <p className="is-module-summary">{module.summary}</p>
        </header>

        <ChapterTabs
          module={module}
          activeId={activeSection.id}
          onSelect={selectSection}
          tabsContainerRef={tabsContainerRef}
        />

        <div className="is-layout">
          <aside className="is-left" aria-label="Riepilogo del modulo">
            <div className="is-rail-box" style={hueStyle(trackHue)}>
              <p className="is-rail-label">Modulo</p>
              <p className="is-rail-title">{module.title}</p>
              <p className="is-rail-text">{module.summary}</p>
              <dl className="is-rail-stats">
                <div>
                  <dt>Sezioni</dt>
                  <dd>{module.stats.sections}</dd>
                </div>
                <div>
                  <dt>Approfondimenti</dt>
                  <dd>{module.stats.details}</dd>
                </div>
                <div>
                  <dt>Lettura</dt>
                  <dd>{module.stats.readTime} min</dd>
                </div>
              </dl>
            </div>
            <div className="is-rail-box">
              <p className="is-rail-label">Come leggere</p>
              <ul className="is-rail-notes">
                <li>Una sezione alla volta, con le schede in alto.</li>
                <li>La sintesi apre ogni sezione; i dettagli restano chiusi fino al clic.</li>
                <li>Il testo è giustificato: puoi passare a bandiera dalla barra in alto.</li>
              </ul>
            </div>
          </aside>

          <article className="is-article">
            <section className="is-chapter" id={activeSection.id} style={hueStyle(hue)}>
              <header className="is-chapter-head">
                <span className="is-chapter-num" aria-hidden="true">
                  {activeSection.number}
                </span>
                <div className="is-chapter-titles">
                  <p className="is-chapter-kicker">
                    Sezione {activeSection.number} di {totalLabel}
                  </p>
                  <h2 dangerouslySetInnerHTML={{ __html: activeSection.titleHtml }} />
                </div>
              </header>

              <div className="is-lead">
                <div className="is-lead-head">
                  <span className="is-lead-tag">In sintesi</span>
                  <span className="is-lead-hint">idea chiave della sezione</span>
                </div>
                <div className="is-lead-content">
                  <BlockList blocks={activeSection.lead} />
                </div>
              </div>

              {activeSection.groups.length > 0 && (
                <details className="is-mobile-outline">
                  <summary>
                    <span>
                      <List size={15} /> In questa sezione
                    </span>
                    <ChevronRight size={16} className="is-mobile-chevron" />
                  </summary>
                  <ul>
                    {activeSection.groups.map((group) => (
                      <li key={group.id}>
                        <a
                          href={`#${group.id}`}
                          onClick={(event) => {
                            event.preventDefault();
                            document
                              .getElementById(group.id)
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            event.currentTarget.closest('details')?.removeAttribute('open');
                          }}
                        >
                          <span>{group.number}</span>
                          {group.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              <div className="is-groups">
                {activeSection.groups.map((group) => (
                  <section
                    className="is-group"
                    id={group.id}
                    data-is-group={group.id}
                    key={group.id}
                    aria-labelledby={`is-${group.id}-title`}
                  >
                    <header className="is-group-head">
                      <span className="is-group-num" aria-hidden="true">
                        {group.number}
                      </span>
                      <h3
                        id={`is-${group.id}-title`}
                        dangerouslySetInnerHTML={{ __html: group.titleHtml }}
                      />
                    </header>
                    <div className="is-group-body">
                      <BlockList blocks={group.blocks} />
                    </div>
                  </section>
                ))}
              </div>
            </section>

            <nav className="is-pager" aria-label="Navigazione tra le sezioni">
              {previous ? (
                <button
                  type="button"
                  className="is-pager-btn is-pager-prev"
                  onClick={() => selectSection(previous.id)}
                >
                  <ArrowLeft size={17} />
                  <span>
                    <small>Sezione precedente</small>
                    <strong>
                      <em>{previous.number}</em> {previous.title}
                    </strong>
                  </span>
                </button>
              ) : (
                <span className="is-pager-btn is-disabled" aria-hidden="true">
                  <span>
                    <small>Sei all&apos;inizio</small>
                    <strong>Prima sezione</strong>
                  </span>
                </span>
              )}
              {next ? (
                <button
                  type="button"
                  className="is-pager-btn is-pager-next"
                  onClick={() => selectSection(next.id)}
                >
                  <span>
                    <small>Sezione successiva</small>
                    <strong>
                      <em>{next.number}</em> {next.title}
                    </strong>
                  </span>
                  <ArrowRight size={17} />
                </button>
              ) : (
                <Link href="/" className="is-pager-btn is-pager-next is-pager-done">
                  <span>
                    <small>Modulo concluso</small>
                    <strong>Torna a tutti i moduli</strong>
                  </span>
                  <Library size={17} />
                </Link>
              )}
            </nav>
          </article>

          <aside className="is-right" aria-label="Indice della sezione" style={hueStyle(hue)}>
            <div className="is-outline">
              <p className="is-rail-label">In questa sezione</p>
              <p className="is-outline-title">{activeSection.title}</p>
              <ol className="is-outline-list">
                {activeSection.groups.map((group) => {
                  const detailCount = group.blocks.filter((block) => block.type === 'collapse').length;
                  return (
                    <li key={group.id}>
                      <a
                        href={`#${group.id}`}
                        className={activeGroupId === group.id ? 'is-active' : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          setActiveGroupId(group.id);
                          document
                            .getElementById(group.id)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        <span className="is-outline-num">{group.number}</span>
                        <span className="is-outline-text">
                          <span className="is-outline-name">{group.title}</span>
                          {detailCount > 0 && (
                            <span className="is-outline-sub">
                              {detailCount} {detailCount === 1 ? 'scheda' : 'schede'}
                            </span>
                          )}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
              <div className="is-outline-foot">
                <div className="is-outline-foot-row">
                  <span>
                    Sezione {activeSection.number} / {totalLabel}
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="is-outline-bar" aria-hidden="true">
                  <span style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    function onPop() {
      setPath(window.location.pathname);
      window.scrollTo(0, 0);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const normalized = path.replace(/^\/+|\/+$/g, '');
  const module = normalized ? findModule(normalized) : undefined;

  useEffect(() => {
    document.title = module
      ? `${module.title} — ${content.site.name}`
      : `Dispense — ${content.site.name}`;
  }, [module]);

  return (
    <>
      <a className="skip-link" href="#contenuto">
        Vai al contenuto
      </a>
      {module ? <ModuleReader key={module.id} module={module} /> : <Home />}
    </>
  );
}
