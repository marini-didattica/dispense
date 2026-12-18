import {
  content,
  findModule,
  hueForSection,
  modulesByTrack,
  TRACK_HUES,
  TRACK_LABELS,
  type ModuleEntry,
} from './content';
import { renderBlocks } from './render';
import { getTheme, toggleTheme } from './theme';

function escapeHtml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function normalize(pathname: string): string {
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}` : '/';
}

function editionUrl(port: number): string {
  const host = window.location.hostname || 'localhost';
  return `${window.location.protocol}//${host}:${port}${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function versionMenuMarkup(): string {
  const groups: { id: 'v3' | 'v2' | 'family' | 'full' | 'new' | 'base'; label: string }[] = [
    { id: 'v3', label: 'Versioni 3.0' },
    { id: 'v2', label: 'Versioni 2.0' },
    { id: 'family', label: 'Figli di Atlante e Officina' },
    { id: 'full', label: 'Fullscreen' },
    { id: 'new', label: 'Primi esperimenti' },
    { id: 'base', label: 'Edizioni 1.0' },
  ];
  const currentPort = window.location.port;
  return `<details class="o-version-menu" data-version-menu>
    <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>
      <span class="o-vm-label">Versioni</span>
      <span class="o-vm-chevron" aria-hidden="true">▾</span>
    </summary>
    <div class="o-version-panel">
      ${groups
        .map((group) => {
          const editions = content.editions.filter((edition) => edition.group === group.id);
          if (editions.length === 0) return '';
          return `<div class="o-version-group">
            <p class="o-version-group-label">${group.label}</p>
            ${editions
              .map(
                (edition) => `<a class="o-version-item${currentPort === String(edition.port) ? ' is-current' : ''}" href="${escapeHtml(editionUrl(edition.port))}" data-edition-link data-edition-port="${edition.port}">
                  <span class="o-version-item-main"><strong>${escapeHtml(edition.name)}</strong><small>${escapeHtml(edition.version)}</small></span>
                  <span class="o-version-item-tag">${escapeHtml(edition.tagline)}</span>
                  <span class="o-version-now">attuale</span>
                </a>`,
              )
              .join('')}
          </div>`;
        })
        .join('')}
    </div>
  </details>`;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function themeIcon(theme: 'dark' | 'light'): string {
  return theme === 'dark'
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
}

function themeButtonMarkup(): string {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  const label = next === 'light' ? 'Giorno' : 'Notte';
  return `${themeIcon(getTheme())}<span class="o-theme-label">${label}</span>`;
}

function syncThemeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (button) {
    button.innerHTML = themeButtonMarkup();
    button.setAttribute(
      'aria-label',
      getTheme() === 'dark' ? 'Passa al tema giorno' : 'Passa al tema notte',
    );
  }
}

function headerMarkup(module?: ModuleEntry): string {
  return `<header class="o-header">
    <div class="o-header-inner">
      <a href="/" class="o-brand" data-link>
        <span class="o-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/><circle cx="12" cy="12" r="2.2"/></svg>
        </span>
        <span class="o-brand-copy">
          <strong>Marini didattica</strong>
          <small>Officina Editoriale · edizione cartacea</small>
        </span>
      </a>
      ${
        module
          ? `<div class="o-crumb"><span aria-hidden="true">/</span><span class="o-crumb-track">${escapeHtml(TRACK_LABELS[module.track] ?? module.track)}</span><span class="o-crumb-title">${escapeHtml(module.title)}</span></div>`
          : ''
      }
      <div class="o-actions">
        ${versionMenuMarkup()}
        ${module ? '<a href="/" class="o-home-link" data-link>← Indice</a>' : ''}
        <button type="button" class="o-theme-btn" data-theme-toggle aria-label="Cambia tema">${themeButtonMarkup()}</button>
      </div>
    </div>
  </header>`;
}

function footerMarkup(): string {
  return `<footer class="o-footer">
    <div class="o-footer-inner">
      <span><strong>Marini didattica</strong> // dispense per studiare con chiarezza</span>
      <span>EDIZIONE <strong>OFFICINA EDITORIALE</strong> · ${new Date().getFullYear()}</span>
    </div>
  </footer>`;
}

const SCHEMA_SVG = `<svg class="o-schema-svg" viewBox="0 0 480 360" role="img" aria-label="Schema di lettura: una sezione mostra prima l'idea chiave, poi i gruppi e gli approfondimenti da aprire.">
  <defs>
    <pattern id="o-schema-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 H 0 V 20" fill="none" stroke="var(--border)" stroke-width="0.7" opacity="0.55"/>
    </pattern>
    <marker id="o-arrow-cyan" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--cyan)"/>
    </marker>
    <marker id="o-arrow-amber" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--amber)"/>
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="359" fill="url(#o-schema-grid)"/>
  <g class="o-schema-ticks" stroke="var(--border-strong)" stroke-width="1">
    <path d="M10 24V10h14M456 10h14v14M470 336v14h-14M24 350H10v-14"/>
  </g>

  <g>
    <rect x="34" y="34" width="412" height="70" rx="3" fill="var(--panel-2)" stroke="var(--cyan)" stroke-width="1.4"/>
    <text x="50" y="55" class="o-schema-mono o-schema-cyan">SEZIONE 01</text>
    <text x="50" y="79" class="o-schema-title">In sintesi</text>
    <text x="50" y="94" class="o-schema-sub">l'idea chiave, a colpo d'occhio</text>
    <circle cx="422" cy="52" r="3" fill="var(--cyan)"/>
    <text x="430" y="56" class="o-schema-mono o-schema-cyan" text-anchor="end">IDEA</text>
  </g>

  <g fill="none" stroke="var(--cyan)" stroke-width="1.3" stroke-dasharray="4 4">
    <path d="M240 104v22" marker-end="url(#o-arrow-cyan)"/>
    <path d="M136 122h202" opacity="0.55"/>
    <path d="M136 122v22" marker-end="url(#o-arrow-cyan)"/>
    <path d="M338 122v22" stroke="var(--amber)" marker-end="url(#o-arrow-amber)"/>
  </g>

  <g>
    <rect x="34" y="148" width="230" height="78" rx="3" fill="var(--panel)" stroke="var(--border-strong)" stroke-width="1.2"/>
    <text x="50" y="169" class="o-schema-mono o-schema-cyan">GRUPPO 1.1</text>
    <text x="50" y="192" class="o-schema-title o-schema-title--sm">Spiegazione</text>
    <text x="50" y="209" class="o-schema-sub">testo chiaro, ordinato, passo passo</text>
  </g>

  <g>
    <rect x="290" y="148" width="156" height="78" rx="3" fill="var(--panel)" stroke="var(--amber)" stroke-width="1.3" stroke-dasharray="5 4"/>
    <text x="304" y="169" class="o-schema-mono o-schema-amber">[+] APPROF.</text>
    <text x="304" y="192" class="o-schema-title o-schema-title--sm">Esempi</text>
    <text x="304" y="209" class="o-schema-sub">codice e schede</text>
  </g>

  <g>
    <rect x="34" y="258" width="412" height="66" rx="3" fill="var(--panel)" stroke="var(--violet)" stroke-width="1.2" stroke-dasharray="3 4"/>
    <text x="50" y="279" class="o-schema-mono o-schema-violet">SCHEDA · TABELLA</text>
    <text x="50" y="301" class="o-schema-title o-schema-title--sm">Dettaglio sempre a portata</text>
    <text x="50" y="316" class="o-schema-sub">apri solo quando ti serve</text>
    <text x="430" y="286" class="o-schema-mono o-schema-violet" text-anchor="end">CHIUDI −</text>
  </g>
</svg>`;

function renderHome(): string {
  const groups = modulesByTrack();
  const totalModules = content.modules.length;
  const totalSections = content.modules.reduce((sum, module) => sum + module.stats.sections, 0);
  const totalDetails = content.modules.reduce((sum, module) => sum + module.stats.details, 0);

  const tracks = groups
    .map(
      ({ track, modules }, trackIndex) => `
      <section class="o-track" style="--hue:${TRACK_HUES[track.slug] ?? 200}" aria-labelledby="o-track-${track.slug}">
        <div class="o-track-head">
          <span class="o-track-index">${String(trackIndex + 1).padStart(2, '0')}</span>
          <h2 id="o-track-${track.slug}">${escapeHtml(track.label)}</h2>
          <span class="o-track-line" aria-hidden="true"></span>
          <span class="o-track-count">${modules.length} ${modules.length === 1 ? 'modulo' : 'moduli'}</span>
        </div>
        <div class="o-module-grid">
          ${modules
            .map(
              (module) => `
            <a href="/${module.id}/" class="o-module-card" data-link>
              <div class="o-card-top">
                <span class="o-card-code">MOD.${module.hasSections ? String(module.order).padStart(2, '0') : '..'}</span>
                <span class="o-card-state">${module.hasSections ? 'DISPONIBILE' : 'IN ARRIVO'}</span>
                <span class="o-card-arrow" aria-hidden="true">→</span>
              </div>
              <h3>${escapeHtml(module.title)}</h3>
              <p>${escapeHtml(module.summary)}</p>
              <div class="o-card-meta">
                ${
                  module.hasSections
                    ? `<span>[${module.stats.sections} sezioni]</span><span>[${module.stats.details} schede]</span><span>[${module.stats.readTime} min]</span>`
                    : '<span>[pubblicazione in arrivo]</span>'
                }
              </div>
            </a>`,
            )
            .join('')}
        </div>
      </section>`,
    )
    .join('');

  return `<main id="contenuto" class="o-home">
    <section class="o-hero">
      <div class="o-hero-copy">
        <p class="o-eyebrow"><span aria-hidden="true">//</span> Dispense tecniche · edizione Officina Editoriale</p>
        <h1>Capire a fondo,<br /><span class="o-hl">un pezzo alla volta.</span></h1>
        <p class="o-hero-sub">${escapeHtml(content.site.description)}</p>
        <div class="o-hero-actions">
          <a href="#moduli" class="o-btn-primary"><span aria-hidden="true">▸</span> Scegli un modulo</a>
          <span class="o-hero-note">sezioni numerate · schede espandibili · codice copiabile</span>
        </div>
      </div>
      <div class="o-schema">${SCHEMA_SVG}</div>
    </section>

    <dl class="o-readouts" aria-label="Il sito in numeri">
      <div><dt>MODULI</dt><dd>${totalModules}</dd></div>
      <div><dt>SEZIONI</dt><dd>${totalSections}</dd></div>
      <div><dt>SCHEDE</dt><dd>${totalDetails}</dd></div>
      <div><dt>PERCORSI</dt><dd>${groups.length}</dd></div>
    </dl>

    <div id="moduli" class="o-tracks">
      <div class="o-tracks-head">
        <h2>Indice dei moduli</h2>
        <span class="o-tracks-code">Scegli un modulo per iniziare</span>
      </div>
      ${tracks}
    </div>
  </main>`;
}

function renderModule(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 200;
  const totalLabel = String(module.stats.sections).padStart(2, '0');

  if (!module.hasSections) {
    return `<main id="contenuto" class="o-module">
      <header class="o-module-head" style="--hue:${trackHue}">
        <a class="o-back" data-link href="/">← Torna all'indice</a>
        <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')}</p>
        <h1>${escapeHtml(module.title)}</h1>
        <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      </header>
      <div class="o-empty">
        <span class="o-empty-tag">[ IN PREPARAZIONE ]</span>
        <div class="o-empty-body">${renderBlocks(module.preamble)}</div>
        <a href="/" class="o-btn-primary" data-link>← Torna a tutti i moduli</a>
      </div>
    </main>`;
  }

  const consoleItems = module.sections
    .map(
      (section) => `
        <li class="o-console-item" data-console-item="${section.id}" style="--hue:${hueForSection(section)}">
          <a class="o-console-link" href="#${section.id}" data-jump="${section.id}">
            <span class="o-console-num">${section.number}</span>
            <span class="o-console-label">${escapeHtml(section.title)}</span>
          </a>
          ${
            section.groups.length > 0
              ? `<ol class="o-console-sub">${section.groups
                  .map(
                    (group) =>
                      `<li><a href="#${group.id}" data-jump="${group.id}"><span>${group.number}</span>${escapeHtml(group.title)}</a></li>`,
                  )
                  .join('')}</ol>`
              : ''
          }
        </li>`,
    )
    .join('');

  const mobileItems = module.sections
    .map(
      (section) =>
        `<li style="--hue:${hueForSection(section)}"><a href="#${section.id}" data-jump="${section.id}"><span class="o-mobile-num">${section.number}</span><span>${escapeHtml(section.title)}</span></a></li>`,
    )
    .join('');

  const sheets = module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const leadHtml = section.lead.length > 0 ? renderBlocks(section.lead) : '';
      const groupsHtml = section.groups
        .map(
          (group) => `
          <section class="o-group" id="${group.id}" style="--hue:${hue}" aria-labelledby="${group.id}-title">
            <header class="o-group-head">
              <span class="o-group-num" aria-hidden="true">${group.number}</span>
              <h3 id="${group.id}-title">${group.titleHtml}</h3>
            </header>
            <div class="o-group-body">${renderBlocks(group.blocks)}</div>
          </section>`,
        )
        .join('');

      return `<section class="o-sheet" id="${section.id}" data-o-section data-number="${section.number}" data-title="${escapeHtml(section.title)}" style="--hue:${hue}">
        <header class="o-sheet-head">
          <div class="o-sheet-num" aria-hidden="true">${section.number}</div>
          <div class="o-sheet-titles">
            <p class="o-sheet-kicker">Sezione ${section.number} / ${totalLabel}</p>
            <h2>${section.titleHtml}</h2>
          </div>
        </header>
        ${
          leadHtml
            ? `<div class="o-lead">
                <div class="o-lead-head">
                  <span class="o-lead-tag">[ In sintesi ]</span>
                  <span class="o-lead-hint">l'essenziale della sezione</span>
                </div>
                <div class="o-lead-body">${leadHtml}</div>
              </div>`
            : ''
        }
        <div class="o-groups">${groupsHtml}</div>
        <footer class="o-sheet-foot">
          <span>Fine sezione ${section.number}</span>
          <button type="button" class="o-top-btn" data-jump-top>Torna su ↑</button>
        </footer>
      </section>`;
    })
    .join('');

  const firstSection = module.sections[0];

  return `<main id="contenuto" class="o-module">
    <header class="o-module-head" style="--hue:${trackHue}">
      <a class="o-back" data-link href="/">← Torna all'indice</a>
      <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')}</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      <dl class="o-stats">
        <div><dt>SEZIONI</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>APPROFONDIMENTI</dt><dd>${module.stats.details}</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>

    <div class="o-layout">
      <aside class="o-sidebar" aria-label="Indice del modulo">
        <div class="o-console">
          <div class="o-console-head">
            <span class="o-console-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>Indice del modulo</span>
          </div>
          <p class="o-console-title">${escapeHtml(module.title)}</p>
          <ol class="o-console-list">${consoleItems}</ol>
          <div class="o-console-foot">
            <span data-progress-label>${firstSection.number} / ${totalLabel}</span>
            <div class="o-console-bar" aria-hidden="true"><span data-progress-fill></span></div>
          </div>
        </div>
      </aside>

      <div class="o-content">
        <div class="o-mobile-index">
          <details>
            <summary>
              <span class="o-mobile-tag">indice</span>
              <strong data-mobile-current>${firstSection.number} · ${escapeHtml(firstSection.title)}</strong>
              <span class="o-mobile-caret" aria-hidden="true">▾</span>
            </summary>
            <ol class="o-mobile-list">${mobileItems}</ol>
          </details>
        </div>
        ${sheets}
        <nav class="o-end" aria-label="Fine del modulo">
          <a href="/" class="o-btn-primary" data-link>← Torna a tutti i moduli</a>
          <button type="button" class="o-top-btn" data-jump-top>Torna in cima ↑</button>
        </nav>
      </div>
    </div>
  </main>`;
}

let cleanup: (() => void) | null = null;
const app = document.getElementById('app')!;

function bindModulePage(): () => void {
  const main = document.querySelector<HTMLElement>('.o-module');
  if (!main) return () => {};

  const sheets = Array.from(document.querySelectorAll<HTMLElement>('[data-o-section]'));
  const consoleItems = Array.from(document.querySelectorAll<HTMLElement>('[data-console-item]'));
  const mobileCurrent = document.querySelector<HTMLElement>('[data-mobile-current]');
  const pageProgress = document.querySelector<HTMLElement>('[data-page-progress]');
  const progressFill = document.querySelector<HTMLElement>('[data-progress-fill]');
  const progressLabel = document.querySelector<HTMLElement>('[data-progress-label]');
  const mobileDetails = document.querySelector<HTMLDetailsElement>('.o-mobile-index details');
  const total = String(sheets.length).padStart(2, '0');

  let ticking = false;

  function update() {
    ticking = false;
    let active = sheets[0];
    for (const sheet of sheets) {
      if (sheet.getBoundingClientRect().top <= 170) active = sheet;
    }
    if (active) {
      const activeId = active.id;
      for (const item of consoleItems) {
        item.classList.toggle('is-active', item.dataset.consoleItem === activeId);
      }
      if (mobileCurrent) {
        mobileCurrent.textContent = `${active.dataset.number ?? ''} · ${active.dataset.title ?? ''}`;
      }
      if (progressLabel) progressLabel.textContent = `${active.dataset.number ?? ''} / ${total}`;
    }

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (pageProgress) pageProgress.style.width = `${ratio * 100}%`;
    if (progressFill) progressFill.style.width = `${ratio * 100}%`;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function onClick(event: Event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const jump = target.closest<HTMLAnchorElement>('[data-jump]');
    if (jump) {
      const id = jump.dataset.jump;
      const element = id ? document.getElementById(id) : null;
      if (!element) return;
      event.preventDefault();
      element.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
      mobileDetails?.removeAttribute('open');
      return;
    }

    const topButton = target.closest<HTMLElement>('[data-jump-top]');
    if (topButton) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  main.addEventListener('click', onClick);
  update();

  if (window.location.hash) {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(hash);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        update();
      });
    }
  }

  return () => {
    window.removeEventListener('scroll', onScroll);
    main.removeEventListener('click', onClick);
  };
}

function render(): void {
  cleanup?.();
  cleanup = null;

  const path = normalize(window.location.pathname);
  const module = path === '/' ? undefined : findModule(path.slice(1));

  document.title = module
    ? `${module.title} — ${content.site.name}`
    : `Dispense — ${content.site.name}`;

  app.innerHTML = `
    <a class="skip-link" href="#contenuto">Vai al contenuto</a>
    <div class="o-progress" aria-hidden="true"><span data-page-progress></span></div>
    ${headerMarkup(module)}
    ${module ? renderModule(module) : renderHome()}
    ${footerMarkup()}
  `;

  syncThemeButton();
  if (module?.hasSections) cleanup = bindModulePage();
}

function navigate(to: string): void {
  window.history.pushState({}, '', to);
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function startApp(): void {
  render();

  window.addEventListener('popstate', () => {
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll<HTMLDetailsElement>('[data-version-menu][open]').forEach((menu) => {
      menu.removeAttribute('open');
    });
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    document.querySelectorAll<HTMLDetailsElement>('[data-version-menu][open]').forEach((menu) => {
      if (!menu.contains(target)) menu.removeAttribute('open');
    });

    const editionLink = target.closest<HTMLAnchorElement>('[data-edition-link]');
    if (editionLink) {
      if (
        event instanceof MouseEvent &&
        (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      ) {
        return;
      }
      event.preventDefault();
      window.location.href = editionUrl(Number(editionLink.dataset.editionPort));
      return;
    }

    const copyButton = target.closest<HTMLButtonElement>('[data-copy-code]');
    if (copyButton) {
      const card = copyButton.closest('.o-code');
      const code = card?.querySelector('code')?.textContent ?? '';
      navigator.clipboard?.writeText(code).then(() => {
        const label = copyButton.querySelector<HTMLElement>('.o-copy-label');
        copyButton.classList.add('is-copied');
        if (label) label.textContent = 'Copiato!';
        window.setTimeout(() => {
          copyButton.classList.remove('is-copied');
          if (label) label.textContent = 'Copia';
        }, 1600);
      });
      return;
    }

    const themeButton = target.closest<HTMLButtonElement>('[data-theme-toggle]');
    if (themeButton) {
      toggleTheme();
      syncThemeButton();
      return;
    }

    const link = target.closest<HTMLAnchorElement>('a[data-link]');
    if (!link) return;
    if (
      event instanceof MouseEvent &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    ) {
      return;
    }
    event.preventDefault();
    navigate(link.getAttribute('href') || '/');
  });
}
