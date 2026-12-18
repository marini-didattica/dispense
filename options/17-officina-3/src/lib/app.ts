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
import {
  getSettings,
  resetSettings,
  subscribeSettings,
  updateSettings,
  type LayoutName,
  type Settings,
  type ThemeName,
} from './settings';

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

function themeIcon(theme: ThemeName): string {
  if (theme === 'dark') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
}

const THEME_LABELS: Record<ThemeName, string> = {
  light: 'Giorno',
  sepia: 'Seppia',
  dark: 'Notte',
};

function themeButtonMarkup(): string {
  const theme = getSettings().theme;
  return `${themeIcon(theme)}<span class="o-theme-label">${THEME_LABELS[theme]}</span>`;
}

function syncThemeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (button) {
    const theme = getSettings().theme;
    button.innerHTML = themeButtonMarkup();
    button.setAttribute('aria-label', `Cambia tema, attuale: ${THEME_LABELS[theme].toLowerCase()}`);
  }
}

const LAYOUT_LABELS: Record<LayoutName, string> = {
  wide: 'Vista larga',
  column: 'Colonna singola',
};

function layoutIcon(layout: LayoutName): string {
  if (layout === 'wide') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="6" height="16" rx="1"/><rect x="12" y="4" width="9" height="16" rx="1"/></svg>';
}

function layoutButtonMarkup(): string {
  const layout = getSettings().layout;
  return `${layoutIcon(layout)}<span class="o-layout-label">${LAYOUT_LABELS[layout]}</span>`;
}

function syncLayoutButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-layout-toggle]');
  if (button) {
    const layout = getSettings().layout;
    const next = layout === 'wide' ? 'column' : 'wide';
    button.innerHTML = layoutButtonMarkup();
    button.setAttribute('aria-label', `Cambia disposizione, attuale: ${LAYOUT_LABELS[layout].toLowerCase()}`);
    button.setAttribute('title', `Passa a: ${LAYOUT_LABELS[next]}`);
  }
}

function slidersIcon(): string {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
}

function settingsPanelMarkup(): string {
  const themes: { value: ThemeName; label: string; hint: string }[] = [
    { value: 'light', label: 'Chiaro', hint: 'Bianco freddo' },
    { value: 'sepia', label: 'Seppia', hint: 'Carta' },
    { value: 'dark', label: 'Scuro', hint: 'Notte' },
  ];
  const fonts: { value: Settings['font']; label: string; hint: string }[] = [
    { value: 'officina', label: 'Officina', hint: 'Archivo' },
    { value: 'atkinson', label: 'Atkinson', hint: 'Alta leggibilità' },
    { value: 'dyslexic', label: 'OpenDyslexic', hint: 'Per dislessia' },
    { value: 'system', label: 'Sistema', hint: 'Font del dispositivo' },
  ];
  const sizes: { value: Settings['size']; label: string }[] = [
    { value: 1, label: 'Piccolo' },
    { value: 2, label: 'Medio' },
    { value: 3, label: 'Grande' },
    { value: 4, label: 'Maxi' },
  ];
  const spacings: { value: Settings['spacing']; label: string }[] = [
    { value: 'normal', label: 'Normale' },
    { value: 'wide', label: 'Ampia' },
    { value: 'extra', label: 'Molto ampia' },
  ];
  const aligns: { value: Settings['align']; label: string; hint: string }[] = [
    { value: 'left', label: 'A bandiera', hint: 'Più facile per dislessia' },
    { value: 'justify', label: 'Giustificato', hint: 'Stile LaTeX, con sillabazione' },
  ];
  const layouts: { value: Settings['layout']; label: string; hint: string }[] = [
    { value: 'wide', label: 'Larga', hint: '2–3 colonne, schermo intero' },
    { value: 'column', label: 'Colonna singola', hint: 'Come Officina 2.0' },
  ];

  const alignIcon = (value: Settings['align']) =>
    value === 'left'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 10h11M4 14h16M4 18h9"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>';

  return `<button type="button" class="o-settings-backdrop" data-settings-close hidden aria-label="Chiudi le preferenze"></button>
  <aside class="o-settings-panel" data-settings-panel role="dialog" aria-modal="true" aria-labelledby="o-settings-title" hidden>
    <div class="o-settings-head">
      <div>
        <h2 id="o-settings-title">Preferenze di lettura</h2>
        <p>Scegli come vuoi leggere: le modifiche si applicano subito a tutte le pagine.</p>
      </div>
      <button type="button" class="o-icon-btn" data-settings-close aria-label="Chiudi le preferenze">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="o-settings-body">
      <section class="o-option" aria-labelledby="o-opt-layout">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/></svg></span>
          <div>
            <h3 id="o-opt-layout">Disposizione</h3>
            <p>Scegli tra la vista larga di Officina 3.0 e la colonna singola di Officina 2.0.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--2">
          ${layouts
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="layout" data-value="${option.value}" aria-pressed="false">
                ${layoutIcon(option.value as LayoutName)}
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-theme">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-7.9-9-7.9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7" r="1"/></svg></span>
          <div>
            <h3 id="o-opt-theme">Tema</h3>
            <p>Scegli il colore dello sfondo e del testo.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--3">
          ${themes
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="theme" data-value="${option.value}" aria-pressed="false">
                <span class="o-theme-swatch o-theme-swatch--${option.value}" aria-hidden="true"></span>
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-font">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg></span>
          <div>
            <h3 id="o-opt-font">Carattere</h3>
            <p>Officina mantiene Archivo; Atkinson e OpenDyslexic aiutano la lettura.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--4">
          ${fonts
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="font" data-value="${option.value}" aria-pressed="false">
                <span class="o-font-sample o-font-sample--${option.value}" aria-hidden="true">Aa</span>
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-size">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg></span>
          <div>
            <h3 id="o-opt-size">Dimensione del testo</h3>
            <p>Ingrandisci o rimpicciolisci il testo delle dispense.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--4">
          ${sizes
            .map(
              (option) => `<button type="button" class="o-seg-btn o-seg-btn--compact" data-setting="size" data-value="${option.value}" aria-pressed="false">
                <span class="o-size-sample o-size-sample--${option.value}" aria-hidden="true">A</span>
                <span class="o-seg-label">${option.label}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-spacing">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h11M4 14h16M4 18h9"/></svg></span>
          <div>
            <h3 id="o-opt-spacing">Spaziatura delle righe</h3>
            <p>Più spazio tra le righe rende il testo meno affollato.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--3">
          ${spacings
            .map(
              (option) => `<button type="button" class="o-seg-btn o-seg-btn--compact" data-setting="spacing" data-value="${option.value}" aria-pressed="false">
                <span class="o-lines-sample o-lines-sample--${option.value}" aria-hidden="true"><span></span><span></span><span></span></span>
                <span class="o-seg-label">${option.label}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-align">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg></span>
          <div>
            <h3 id="o-opt-align">Allineamento del testo</h3>
            <p>Giustificato imita la pagina di un libro o di LaTeX; a bandiera evita spazi larghi tra le parole.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--2">
          ${aligns
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="align" data-value="${option.value}" aria-pressed="false">
                ${alignIcon(option.value)}
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>
    </div>
    <div class="o-settings-foot">
      <button type="button" class="o-reset" data-settings-reset>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>
        Ripristina predefinite
      </button>
      <span>Salvate su questo dispositivo</span>
    </div>
  </aside>`;
}

function syncSettingsUI(): void {
  const current = getSettings();
  document.querySelectorAll<HTMLButtonElement>('[data-setting]').forEach((button) => {
    const key = button.dataset.setting as keyof Settings;
    const active = String(current[key]) === button.dataset.value;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (panel && trigger) {
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
  }
  syncThemeButton();
  syncLayoutButton();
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
          <small>Officina 3.0 · lettura facilitata</small>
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
        <button type="button" class="o-layout-btn" data-layout-toggle aria-label="Cambia disposizione">${layoutButtonMarkup()}</button>
        <button type="button" class="o-settings-btn" data-settings-open aria-label="Preferenze di lettura" aria-haspopup="dialog" aria-expanded="false">
          <span class="o-aa" aria-hidden="true">Aa</span>
          <span class="o-settings-label">Testo e lettura</span>
          ${slidersIcon()}
        </button>
        <button type="button" class="o-theme-btn" data-theme-toggle aria-label="Cambia tema">${themeButtonMarkup()}</button>
      </div>
    </div>
  </header>`;
}

function footerMarkup(): string {
  return `<footer class="o-footer">
    <div class="o-footer-inner">
      <span><strong>Marini didattica</strong> // dispense per studiare con chiarezza</span>
      <span>EDIZIONE <strong>OFFICINA 3.0</strong> · ${new Date().getFullYear()}</span>
    </div>
  </footer>`;
}

const SCHEMA_SVG = `<svg class="o-schema-svg" viewBox="0 0 480 360" role="img" aria-label="Schema di lettura: una sezione mostra prima l'idea chiave, poi le sottosezioni richiudibili da aprire quando servono.">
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
    <text x="50" y="169" class="o-schema-mono o-schema-cyan">SOTTOSEZIONE 1.1</text>
    <text x="50" y="192" class="o-schema-title o-schema-title--sm">Titolo del gruppo</text>
    <text x="50" y="209" class="o-schema-sub">si apre solo quando ti serve</text>
  </g>

  <g>
    <rect x="290" y="148" width="156" height="78" rx="3" fill="var(--panel)" stroke="var(--amber)" stroke-width="1.3" stroke-dasharray="5 4"/>
    <text x="304" y="169" class="o-schema-mono o-schema-amber">[+] SCHEDA</text>
    <text x="304" y="192" class="o-schema-title o-schema-title--sm">Esempi</text>
    <text x="304" y="209" class="o-schema-sub">codice e schede</text>
  </g>

  <g>
    <rect x="34" y="258" width="412" height="66" rx="3" fill="var(--panel)" stroke="var(--violet)" stroke-width="1.2" stroke-dasharray="3 4"/>
    <text x="50" y="279" class="o-schema-mono o-schema-violet">LETTURA FACILITATA</text>
    <text x="50" y="301" class="o-schema-title o-schema-title--sm">Testo su misura</text>
    <text x="50" y="316" class="o-schema-sub">tema, carattere, dimensione, spaziatura e allineamento</text>
    <text x="430" y="286" class="o-schema-mono o-schema-violet" text-anchor="end">Aa</text>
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
        <p class="o-eyebrow"><span aria-hidden="true">//</span> Dispense tecniche · edizione Officina 3.0</p>
        <h1>Capire a fondo,<br /><span class="o-hl">un pezzo alla volta.</span></h1>
        <p class="o-hero-sub">${escapeHtml(content.site.description)}</p>
        <div class="o-hero-actions">
          <a href="#moduli" class="o-btn-primary"><span aria-hidden="true">▸</span> Scegli un modulo</a>
          <span class="o-hero-note">sezioni fullscreen · sottosezioni richiudibili · lettura facilitata</span>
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

  const groupsMarkup = (section: ModuleEntry['sections'][number]): string => {
    const hue = hueForSection(section);
    return section.groups
      .map((group) => {
        const singleCollapse = group.blocks.length === 1 && group.blocks[0].type === 'collapse';
        const body = singleCollapse
          ? renderBlocks(group.blocks[0].blocks ?? [])
          : renderBlocks(group.blocks);
        return `<details class="o-group o-group--collapsible" id="${group.id}" style="--hue:${hue}" data-o-group>
            <summary class="o-group-summary">
              <span class="o-group-num" aria-hidden="true">${group.number}</span>
              <span class="o-group-title">${group.titleHtml}</span>
              <span class="o-group-toggle" aria-hidden="true"><span class="o-group-open">+</span><span class="o-group-close">−</span></span>
            </summary>
            <div class="o-group-body">${body}</div>
          </details>`;
      })
      .join('');
  };

  const sheets = module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const leadHtml = section.lead.length > 0 ? renderBlocks(section.lead) : '';
      const groupsHtml = groupsMarkup(section);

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
        <div><dt>SCHEDE</dt><dd>${module.stats.details}</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>

    <div class="o-layout">
      <aside class="o-sidebar" aria-label="Indice del modulo">
        <div class="o-console">
          <div class="o-console-head">
            <span class="o-console-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>indice.modulo</span>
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
        </nav>
      </div>
    </div>
  </main>`;
}

let cleanup: (() => void) | null = null;
const app = document.getElementById('app')!;
let settingsOpen = false;

function openSettingsPanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  settingsOpen = true;
  backdrop.hidden = false;
  panel.hidden = false;
  trigger?.setAttribute('aria-expanded', 'true');
  panel.querySelector<HTMLElement>('.o-icon-btn')?.focus();
}

function closeSettingsPanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  settingsOpen = false;
  backdrop.hidden = true;
  panel.hidden = true;
  trigger?.setAttribute('aria-expanded', 'false');
  trigger?.focus();
}

function revealTarget(element: Element): void {
  let details = element instanceof HTMLDetailsElement ? element : element.closest('details');
  while (details) {
    details.open = true;
    const parent = details.parentElement;
    details = parent ? parent.closest('details') : null;
  }
}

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
      revealTarget(element);
      element.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
      mobileDetails?.removeAttribute('open');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  main.addEventListener('click', onClick);
  update();

  if (window.location.hash) {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(hash);
    if (target) {
      revealTarget(target);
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
  settingsOpen = false;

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
    ${settingsPanelMarkup()}
  `;

  syncSettingsUI();
  if (module?.hasSections) cleanup = bindModulePage();
}

function navigate(to: string): void {
  window.history.pushState({}, '', to);
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function startApp(): void {
  subscribeSettings(() => syncSettingsUI());
  render();

  window.addEventListener('popstate', () => {
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (settingsOpen) {
      closeSettingsPanel();
      return;
    }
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

    const layoutButton = target.closest<HTMLButtonElement>('[data-layout-toggle]');
    if (layoutButton) {
      const next = getSettings().layout === 'wide' ? 'column' : 'wide';
      updateSettings({ layout: next });
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-open]')) {
      openSettingsPanel();
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-close]')) {
      closeSettingsPanel();
      return;
    }

    const settingButton = target.closest<HTMLButtonElement>('[data-setting]');
    if (settingButton) {
      const key = settingButton.dataset.setting as keyof Settings;
      const rawValue = settingButton.dataset.value ?? '';
      const value = key === 'size' ? Number(rawValue) : rawValue;
      updateSettings({ [key]: value } as unknown as Partial<Settings>);
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-reset]')) {
      resetSettings();
      syncSettingsUI();
      return;
    }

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
      const order: ThemeName[] = ['light', 'sepia', 'dark'];
      const current = getSettings().theme;
      const next = order[(order.indexOf(current) + 1) % order.length];
      updateSettings({ theme: next });
      syncSettingsUI();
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
