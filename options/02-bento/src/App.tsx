import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  GraduationCap,
  LayoutGrid,
  List,
  Moon,
  Sparkles,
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
      localStorage.setItem('theme', next ? 'dark' : 'light');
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
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function Header({ module }: { module?: ModuleEntry }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-logo" aria-hidden="true">
            <LayoutGrid size={17} strokeWidth={2.5} />
          </span>
          <span className="brand-copy">
            <strong>Marini didattica</strong>
            <small>Edizione Bento</small>
          </span>
        </Link>

        {module && (
          <div className="topbar-crumb">
            <span className="crumb-sep" aria-hidden="true">
              /
            </span>
            <span
              className="crumb-track"
              style={hueStyle(TRACK_HUES[module.track] ?? 268)}
            >
              {TRACK_LABELS[module.track]}
            </span>
            <span className="crumb-title">{module.title}</span>
          </div>
        )}

        <div className="topbar-actions">
          {module && (
            <Link href="/" className="topbar-home" ariaLabel="Tutti i moduli">
              <LayoutGrid size={15} />
              <span>Tutti i moduli</span>
            </Link>
          )}
          <VersionMenu />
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
      <main id="contenuto" className="home">
        <section className="home-hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Dispense per studiare meglio
            </p>
            <h1>
              Tutto a
              <br />
              <span className="hl">colpo d&apos;occhio.</span>
            </h1>
            <p className="hero-sub">{content.site.description}</p>
            <div className="hero-tags" aria-label="Punti di forza">
              <span className="hero-tag">
                <Sparkles size={14} /> Capitoli colorati
              </span>
              <span className="hero-tag">
                <List size={14} /> Un capitolo alla volta
              </span>
              <span className="hero-tag">
                <BookOpen size={14} /> Schede espandibili
              </span>
            </div>
          </div>

          <div className="hero-tiles" aria-label="Il sito in numeri">
            <div className="tile tile--indigo">
              <LayoutGrid size={20} />
              <strong>{totalModules}</strong>
              <span>moduli</span>
            </div>
            <div className="tile tile--amber">
              <Sparkles size={20} />
              <strong>{totalSections}</strong>
              <span>capitoli</span>
            </div>
            <div className="tile tile--teal">
              <BookOpen size={20} />
              <strong>{totalDetails}</strong>
              <span>schede</span>
            </div>
            <div className="tile tile--rose">
              <GraduationCap size={20} />
              <strong>{groups.length}</strong>
              <span>percorsi</span>
            </div>
          </div>
        </section>

        <div className="home-tracks">
          {groups.map(({ track, modules }) => (
            <section
              className="track-section"
              key={track.slug}
              aria-labelledby={`track-${track.slug}`}
              style={hueStyle(TRACK_HUES[track.slug] ?? 268)}
            >
              <div className="track-head">
                <h2 id={`track-${track.slug}`}>{track.label}</h2>
                <span className="track-line" aria-hidden="true" />
                <span className="track-count">
                  {modules.length} {modules.length === 1 ? 'modulo' : 'moduli'}
                </span>
              </div>

              <div className="module-grid">
                {modules.map((module) => (
                  <Link
                    href={`/${module.id}/`}
                    className="module-card"
                    key={module.id}
                  >
                    <div className="module-card-top">
                      <span className="module-num">
                        {module.hasSections
                          ? String(module.order).padStart(2, '0')
                          : '···'}
                      </span>
                      <span className="module-state">
                        {module.hasSections ? 'Modulo' : 'In arrivo'}
                      </span>
                      <span className="module-arrow" aria-hidden="true">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                    <h3>{module.title}</h3>
                    <p>{module.summary}</p>
                    <div className="module-meta">
                      {module.hasSections ? (
                        <>
                          <span>
                            <BookOpen size={13} /> {module.stats.sections} capitoli
                          </span>
                          <span>
                            <Sparkles size={13} /> {module.stats.details} schede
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
        </div>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>Marini didattica</strong> · Dispense per studiare con chiarezza
          </span>
          <span>
            Edizione <strong>Bento</strong> · {new Date().getFullYear()}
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
    const active = container?.querySelector<HTMLElement>('.chapter-tab.is-active');
    if (!container || !active) return;
    const target = active.offsetLeft - container.clientWidth / 2 + active.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, target),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [activeId, tabsContainerRef]);

  return (
    <div className="chapter-tabs-wrap">
      <div className="chapter-tabs" ref={tabsContainerRef} aria-label="Capitoli del modulo">
        {module.sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <button
              key={section.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              className={`chapter-tab${isActive ? ' is-active' : ''}`}
              style={hueStyle(hueForSection(section))}
              onClick={() => onSelect(section.id)}
            >
              <span className="tab-num">{section.number}</span>
              <span className="tab-label" dangerouslySetInnerHTML={{ __html: section.titleHtml }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ModuleReader({ module }: { module: ModuleEntry }) {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 268;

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
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-group-id]'));
    if (!('IntersectionObserver' in window) || elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveGroupId((visible[0].target as HTMLElement).dataset.groupId ?? null);
        }
      },
      { rootMargin: '-24% 0px -62% 0px', threshold: [0, 1] },
    );
    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [activeId, module.id, activeSection]);

  if (!module.hasSections || !activeSection) {
    return (
      <>
        <Header module={module} />
        <main id="contenuto" className="module-main">
          <div className="module-hero" style={hueStyle(trackHue)}>
            <Link href="/" className="back-link">
              <ArrowLeft size={15} /> Tutti i moduli
            </Link>
            <span className="track-chip">{trackLabel}</span>
            <h1>{module.title}</h1>
            <p className="module-summary">{module.summary}</p>
          </div>
          <div className="empty-card">
            <span className="empty-badge">In preparazione</span>
            <div className="empty-content">
              <BlockList blocks={module.preamble} />
            </div>
            <Link href="/" className="btn-primary">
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

  return (
    <>
      <Header module={module} />
      <main id="contenuto" className="module-main" style={hueStyle(hue)}>
        <header className="module-hero" style={hueStyle(trackHue)}>
          <Link href="/" className="back-link">
            <ArrowLeft size={15} /> Tutti i moduli
          </Link>
          <div className="module-hero-row">
            <div>
              <span className="track-chip">{trackLabel}</span>
              <h1>{module.title}</h1>
              <p className="module-summary">{module.summary}</p>
            </div>
            <div className="hero-stats" aria-label="Statistiche del modulo">
              <div>
                <BookOpen size={15} />
                <strong>{module.stats.sections}</strong>
                <span>capitoli</span>
              </div>
              <div>
                <Sparkles size={15} />
                <strong>{module.stats.details}</strong>
                <span>schede</span>
              </div>
              <div>
                <Clock size={15} />
                <strong>{module.stats.readTime} min</strong>
                <span>lettura</span>
              </div>
            </div>
          </div>
        </header>

        <ChapterTabs
          module={module}
          activeId={activeSection.id}
          onSelect={selectSection}
          tabsContainerRef={tabsContainerRef}
        />

        <div className="reader-grid">
          <article className="bento-article">
            <section className="chapter-card" id={activeSection.id} style={hueStyle(hue)}>
              <div className="chapter-top">
                <div className="chapter-badge" aria-hidden="true">
                  <span>Cap.</span>
                  {activeSection.number}
                </div>
                <div className="chapter-title-wrap">
                  <p className="chapter-kicker">
                    Capitolo {activeSection.number} di {totalLabel}
                  </p>
                  <h2 dangerouslySetInnerHTML={{ __html: activeSection.titleHtml }} />
                </div>
              </div>

              <div className="lead-tile">
                <div className="lead-head">
                  <span className="lead-pill">
                    <Sparkles size={14} /> In sintesi
                  </span>
                  <span className="lead-hint">L&apos;idea chiave del capitolo</span>
                </div>
                <div className="lead-content">
                  <BlockList blocks={activeSection.lead} />
                </div>
              </div>

              {activeSection.groups.length > 0 && (
                <details className="mobile-outline">
                  <summary>
                    <span>
                      <List size={15} /> In questa sezione
                    </span>
                    <ChevronRight size={16} className="mobile-outline-chevron" />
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
                            const details = event.currentTarget.closest('details');
                            details?.removeAttribute('open');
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

              <div className="groups">
                {activeSection.groups.map((group) => (
                  <section
                    className="group-card"
                    id={group.id}
                    data-group-id={group.id}
                    key={group.id}
                    aria-labelledby={`${group.id}-title`}
                  >
                    <div className="group-head">
                      <span className="group-num" aria-hidden="true">
                        {group.number}
                      </span>
                      <h3
                        id={`${group.id}-title`}
                        dangerouslySetInnerHTML={{ __html: group.titleHtml }}
                      />
                    </div>
                    <div className="group-body">
                      <BlockList blocks={group.blocks} />
                    </div>
                  </section>
                ))}
              </div>
            </section>

            <nav className="chapter-pager" aria-label="Passa a un altro capitolo">
              {previous ? (
                <button type="button" className="pager-btn pager-prev" onClick={() => selectSection(previous.id)}>
                  <ArrowLeft size={18} />
                  <span>
                    <small>Capitolo precedente</small>
                    <strong>
                      <em>{previous.number}</em> {previous.title}
                    </strong>
                  </span>
                </button>
              ) : (
                <span className="pager-btn is-disabled" aria-hidden="true">
                  <span>
                    <small>Sei all&apos;inizio</small>
                    <strong>Primo capitolo</strong>
                  </span>
                </span>
              )}
              {next ? (
                <button type="button" className="pager-btn pager-next" onClick={() => selectSection(next.id)}>
                  <span>
                    <small>Capitolo successivo</small>
                    <strong>
                      <em>{next.number}</em> {next.title}
                    </strong>
                  </span>
                  <ArrowRight size={18} />
                </button>
              ) : (
                <Link href="/" className="pager-btn pager-next pager-done">
                  <span>
                    <small>Modulo completato</small>
                    <strong>Torna a tutti i moduli</strong>
                  </span>
                  <LayoutGrid size={18} />
                </Link>
              )}
            </nav>
          </article>

          <aside className="outline-card" aria-label="Struttura del capitolo">
            <div className="outline-head">
              <span className="outline-icon">
                <List size={15} />
              </span>
              <div>
                <p>In questa sezione</p>
                <strong>{activeSection.title}</strong>
              </div>
            </div>
            <ol className="outline-list">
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
                      <span className="outline-num">{group.number}</span>
                      <span className="outline-text">
                        <span className="outline-title">{group.title}</span>
                        {detailCount > 0 && (
                          <span className="outline-sub">
                            {detailCount} {detailCount === 1 ? 'scheda' : 'schede'}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
            <div className="outline-foot">
              <span>
                Capitolo {activeSection.number} / {totalLabel}
              </span>
              <div className="outline-dots" aria-hidden="true">
                {module.sections.map((section) => (
                  <span
                    key={section.id}
                    className={section.id === activeSection.id ? 'is-active' : undefined}
                  />
                ))}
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
    const base = module ? `${module.title} — ${content.site.name}` : `Dispense — ${content.site.name}`;
    document.title = base;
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
