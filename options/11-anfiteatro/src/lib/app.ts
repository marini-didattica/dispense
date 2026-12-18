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

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  return `<details class="a-version-menu" data-version-menu>
    <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
      <span aria-hidden="true">Versioni</span>
      <span class="a-vm-chevron" aria-hidden="true">▾</span>
    </summary>
    <div class="a-version-panel">
      ${groups
        .map((group) => {
          const editions = content.editions.filter((edition) => edition.group === group.id);
          if (editions.length === 0) return '';
          return `<div class="a-version-group">
            <p class="a-version-group-label">${group.label}</p>
            ${editions
              .map(
                (edition) => `<a class="a-version-item${currentPort === String(edition.port) ? ' is-current' : ''}" href="${escapeHtml(editionUrl(edition.port))}" data-edition-link data-edition-port="${edition.port}">
                  <span class="a-version-item-main"><strong>${escapeHtml(edition.name)}</strong><small>${escapeHtml(edition.version)}</small></span>
                  <span class="a-version-item-tag">${escapeHtml(edition.tagline)}</span>
                  <span class="a-version-now">attuale</span>
                </a>`,
              )
              .join('')}
          </div>`;
        })
        .join('')}
    </div>
  </details>`;
}

function themeButtonMarkup(): string {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  const label = next === 'light' ? 'Giorno' : 'Notte';
  const icon =
    getTheme() === 'dark'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
  return `${icon}<span class="a-btn-label">${label}</span>`;
}

function isJustifyOn(): boolean {
  return document.documentElement.dataset.justify !== 'false';
}

function syncJustifyButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-justify-toggle]');
  if (!button) return;
  const on = isJustifyOn();
  button.setAttribute('aria-pressed', String(on));
  const label = button.querySelector<HTMLElement>('.a-btn-label');
  if (label) label.textContent = on ? 'Giustificato' : 'A bandiera';
}

function applyJustify(on: boolean): void {
  document.documentElement.dataset.justify = on ? 'true' : 'false';
  try {
    localStorage.setItem('anfiteatro-justify', on ? 'true' : 'false');
  } catch {
    // ignore
  }
  syncJustifyButton();
}

function syncThemeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!button) return;
  button.innerHTML = themeButtonMarkup();
  button.setAttribute(
    'aria-label',
    getTheme() === 'dark' ? 'Passa al tema giorno' : 'Passa al tema notte',
  );
}

function headerMarkup(module?: ModuleEntry): string {
  return `<header class="a-header">
    <div class="a-header-inner">
      <a href="/" class="a-brand" data-link>
        <span class="a-brand-mark" aria-hidden="true">M</span>
        <span class="a-brand-copy">
          <strong>Marini didattica</strong>
          <small>Anfiteatro · lettura ad ampio respiro</small>
        </span>
      </a>
      ${
        module
          ? `<div class="a-crumb"><span aria-hidden="true">/</span><span class="a-crumb-track">${escapeHtml(TRACK_LABELS[module.track] ?? module.track)}</span><span class="a-crumb-title">${escapeHtml(module.title)}</span></div>`
          : ''
      }
      <div class="a-actions">
        ${versionMenuMarkup()}
        <button type="button" class="a-tool-btn a-justify-btn" data-justify-toggle aria-pressed="true" aria-label="Attiva o disattiva il testo giustificato">
          <span aria-hidden="true">≡</span><span class="a-btn-label">Giustificato</span>
        </button>
        <button type="button" class="a-tool-btn a-theme-btn" data-theme-toggle aria-label="Cambia tema">${themeButtonMarkup()}</button>
      </div>
    </div>
  </header>`;
}

function footerMarkup(): string {
  return `<footer class="a-footer">
    <div class="a-footer-inner">
      <span><strong>Marini didattica</strong> · Anfiteatro</span>
      <span>EDIZIONE ANFITEATRO 1.0 · ${new Date().getFullYear()}</span>
    </div>
  </footer>`;
}

function renderHome(): string {
  const groups = modulesByTrack();
  const totalModules = content.modules.length;
  const totalSections = content.modules.reduce((sum, module) => sum + module.stats.sections, 0);
  const totalDetails = content.modules.reduce((sum, module) => sum + module.stats.details, 0);

  const tracks = groups
    .map(
      ({ track, modules }) => `
      <section class="a-track" style="--hue:${TRACK_HUES[track.slug] ?? 160}" aria-labelledby="a-track-${track.slug}">
        <div class="a-track-head">
          <h2 id="a-track-${track.slug}">${escapeHtml(track.label)}</h2>
          <span class="a-track-rule" aria-hidden="true"></span>
          <span class="a-track-count">${modules.length} ${modules.length === 1 ? 'modulo' : 'moduli'}</span>
        </div>
        <div class="a-module-grid">
          ${modules
            .map(
              (module) => `<a href="/${module.id}/" class="a-module-card" data-link>
                <div class="a-card-top">
                  <span class="a-card-num">${module.hasSections ? String(module.order).padStart(2, '0') : '···'}</span>
                  <span class="a-card-state">${module.hasSections ? 'Modulo' : 'In arrivo'}</span>
                  <span class="a-card-arrow" aria-hidden="true">→</span>
                </div>
                <h3>${escapeHtml(module.title)}</h3>
                <p>${escapeHtml(module.summary)}</p>
                <div class="a-card-meta">${
                  module.hasSections
                    ? `<span>${module.stats.sections} sezioni</span><span>${module.stats.details} approfondimenti</span><span>${module.stats.readTime} min</span>`
                    : '<span>Pubblicazione in arrivo</span>'
                }</div>
              </a>`,
            )
            .join('')}
        </div>
      </section>`,
    )
    .join('');

  return `<main id="contenuto" class="a-home">
    <section class="a-hero">
      <div class="a-hero-copy">
        <p class="a-eyebrow"><span aria-hidden="true">—</span> Marini didattica · Anfiteatro</p>
        <h1>Il sapere,<br /><em>a tutto schermo.</em></h1>
        <p class="a-hero-sub">${escapeHtml(content.site.description)}</p>
        <dl class="a-stats">
          <div><dt>Moduli</dt><dd>${totalModules}</dd></div>
          <div><dt>Sezioni</dt><dd>${totalSections}</dd></div>
          <div><dt>Approfondimenti</dt><dd>${totalDetails}</dd></div>
        </dl>
      </div>
      <aside class="a-index-card" aria-label="Indice dei percorsi">
        <div class="a-index-head">
          <span>INDICE RAPIDO</span>
          <span>${groups.length} percorsi</span>
        </div>
        <ol class="a-index-list">
          ${groups
            .map(
              ({ track, modules }, index) => `<li>
                <a href="#a-track-${track.slug}">
                  <span class="a-index-num">${String(index + 1).padStart(2, '0')}</span>
                  <span class="a-index-name">${escapeHtml(track.label)}</span>
                  <span class="a-index-count">${modules.length} moduli</span>
                </a>
              </li>`,
            )
            .join('')}
        </ol>
        <p class="a-index-note">Ogni sezione è una doppia pagina: sintesi e titolo a sinistra, spiegazione e schede a destra.</p>
      </aside>
    </section>

    <div id="moduli" class="a-tracks">
      ${tracks}
    </div>
  </main>`;
}

function renderModule(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 160;
  const totalLabel = String(module.stats.sections).padStart(2, '0');

  if (!module.hasSections) {
    return `<main id="contenuto" class="a-module">
      <header class="a-module-head" style="--hue:${trackHue}">
        <a class="a-back" data-link href="/">← Indice generale</a>
        <p class="a-module-kicker">${escapeHtml(trackLabel)} <span>/</span> Modulo ${String(module.order).padStart(2, '0')}</p>
        <h1>${escapeHtml(module.title)}</h1>
        <p class="a-module-summary">${escapeHtml(module.summary)}</p>
      </header>
      <div class="a-empty">
        <span class="a-empty-tag">In preparazione</span>
        <div class="a-empty-body">${renderBlocks(module.preamble)}</div>
        <a href="/" class="a-home-btn" data-link>← Torna a tutti i moduli</a>
      </div>
    </main>`;
  }

  const tabs = module.sections
    .map(
      (section) => `<a class="a-tab" href="#${section.id}" data-a-tab="${section.id}" style="--hue:${hueForSection(section)}">
        <span class="a-tab-num">${section.number}</span>
        <span class="a-tab-label">${section.title}</span>
      </a>`,
    )
    .join('');

  const spreads = module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const leadHtml = section.lead.length > 0 ? renderBlocks(section.lead) : '';
      const groupsHtml = section.groups
        .map(
          (group) => `<section class="a-group" id="${group.id}">
            <header class="a-group-head">
              <span class="a-group-num" aria-hidden="true">${group.number}</span>
              <h3>${group.titleHtml}</h3>
            </header>
            <div class="a-group-body">${renderBlocks(group.blocks)}</div>
          </section>`,
        )
        .join('');

      return `<section class="a-spread" id="${section.id}" data-a-section="${section.id}" style="--hue:${hue}">
        <aside class="a-aside">
          <p class="a-kicker">Sezione ${section.number} <span aria-hidden="true">/</span> ${totalLabel}</p>
          <div class="a-bignum" aria-hidden="true">${section.number}</div>
          <h2>${section.titleHtml}</h2>
          ${
            leadHtml
              ? `<div class="a-lead">
                  <span class="a-lead-label">In sintesi</span>
                  <div class="a-lead-body">${leadHtml}</div>
                </div>`
              : ''
          }
        </aside>
        <div class="a-main">
          <div class="a-main-inner">${groupsHtml}</div>
        </div>
      </section>`;
    })
    .join('');

  return `<main id="contenuto" class="a-module">
    <header class="a-module-head" style="--hue:${trackHue}">
      <a class="a-back" data-link href="/">← Indice generale</a>
      <p class="a-module-kicker">${escapeHtml(trackLabel)} <span>/</span> Modulo ${String(module.order).padStart(2, '0')}</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="a-module-summary">${escapeHtml(module.summary)}</p>
      <dl class="a-module-stats">
        <div><dt>Sezioni</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>Approfondimenti</dt><dd>${module.stats.details}</dd></div>
        <div><dt>Lettura</dt><dd>${module.stats.readTime} min</dd></div>
      </dl>
    </header>

    <nav class="a-tabs-wrap" aria-label="Sezioni del modulo">
      <div class="a-tabs">${tabs}</div>
    </nav>

    <div class="a-spreads">${spreads}</div>

    <nav class="a-end" aria-label="Fine del modulo">
      <a href="/" data-link>← Torna a tutti i moduli</a>
      <button type="button" class="a-top-btn" data-jump-top>Torna in cima ↑</button>
    </nav>
  </main>`;
}

let cleanup: (() => void) | null = null;
const app = document.getElementById('app')!;

function bindModulePage(): () => void {
  const main = document.querySelector<HTMLElement>('.a-module');
  if (!main) return () => {};

  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-a-section]'));
  const tabs = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-a-tab]'));
  const tabsContainer = document.querySelector<HTMLElement>('.a-tabs');
  const progress = document.querySelector<HTMLElement>('[data-a-progress]');
  let activeId = '';
  let ticking = false;

  function update() {
    ticking = false;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 165) active = section;
    }
    if (active) {
      const id = active.dataset.aSection || active.id;
      const changed = id !== activeId;
      activeId = id;
      for (const tab of tabs) {
        const on = tab.dataset.aTab === id;
        tab.classList.toggle('is-active', on);
        if (on) tab.setAttribute('aria-current', 'location');
        else tab.removeAttribute('aria-current');
      }
      if (changed && tabsContainer) {
        const activeTab = tabs.find((tab) => tab.dataset.aTab === id);
        if (activeTab) {
          const left = activeTab.offsetLeft - tabsContainer.clientWidth / 2 + activeTab.clientWidth / 2;
          tabsContainer.scrollTo({
            left: Math.max(0, left),
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
        }
      }
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.width = `${ratio * 100}%`;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  update();

  if (window.location.hash) {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(hash);
    if (target) {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
  }

  return () => window.removeEventListener('scroll', onScroll);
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
    <div class="a-progress" aria-hidden="true"><span data-a-progress></span></div>
    ${headerMarkup(module)}
    ${module ? renderModule(module) : renderHome()}
    ${footerMarkup()}
  `;

  syncThemeButton();
  syncJustifyButton();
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
      const card = copyButton.closest('.a-code');
      const code = card?.querySelector('code')?.textContent ?? '';
      navigator.clipboard?.writeText(code).then(() => {
        const label = copyButton.querySelector<HTMLElement>('.a-copy-label');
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

    const justifyButton = target.closest<HTMLButtonElement>('[data-justify-toggle]');
    if (justifyButton) {
      applyJustify(!isJustifyOn());
      return;
    }

    const topButton = target.closest<HTMLElement>('[data-jump-top]');
    if (topButton) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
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
