import {
  content,
  findModule,
  modulesByTrack,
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
  return `<details class="t-version-menu" data-version-menu>
    <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
      <span aria-hidden="true">Versioni</span>
      <span class="t-vm-chevron" aria-hidden="true">▾</span>
    </summary>
    <div class="t-version-panel">
      ${groups
        .map((group) => {
          const editions = content.editions.filter((edition) => edition.group === group.id);
          if (editions.length === 0) return '';
          return `<div class="t-version-group">
            <p class="t-version-group-label">${group.label}</p>
            ${editions
              .map(
                (edition) => `<a class="t-version-item${currentPort === String(edition.port) ? ' is-current' : ''}" href="${escapeHtml(editionUrl(edition.port))}" data-edition-link data-edition-port="${edition.port}">
                  <span class="t-version-item-main"><strong>${escapeHtml(edition.name)}</strong><small>${escapeHtml(edition.version)}</small></span>
                  <span class="t-version-item-tag">${escapeHtml(edition.tagline)}</span>
                  <span class="t-version-now">attuale</span>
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
  return `${icon}<span class="t-btn-label">${label}</span>`;
}

function isJustifyOn(): boolean {
  return document.documentElement.dataset.justify !== 'false';
}

function syncJustifyButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-justify-toggle]');
  if (!button) return;
  const on = isJustifyOn();
  button.setAttribute('aria-pressed', String(on));
  const label = button.querySelector<HTMLElement>('.t-btn-label');
  if (label) label.textContent = on ? 'Giustificato' : 'A bandiera';
}

function applyJustify(on: boolean): void {
  document.documentElement.dataset.justify = on ? 'true' : 'false';
  try {
    localStorage.setItem('trattato-justify', on ? 'true' : 'false');
  } catch {
    // ignore
  }
  syncJustifyButton();
}

function syncSizeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-size-cycle]');
  const size = Number(document.documentElement.dataset.size || '1');
  const label = button?.querySelector<HTMLElement>('[data-size-label]');
  if (label) label.textContent = `${[100, 110, 120][Math.max(0, Math.min(2, size - 1))]}%`;
  button?.setAttribute('aria-label', `Cambia dimensione del testo (attuale ${label?.textContent ?? ''})`);
}

function cycleSize(): void {
  const current = Number(document.documentElement.dataset.size || '1');
  const next = current >= 3 ? 1 : current + 1;
  document.documentElement.dataset.size = String(next);
  try {
    localStorage.setItem('trattato-size', String(next));
  } catch {
    // ignore
  }
  syncSizeButton();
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
  return `<header class="t-header">
    <div class="t-header-inner">
      <a href="/" class="t-brand" data-link>
        <span class="t-brand-mark" aria-hidden="true">M</span>
        <span class="t-brand-copy">
          <strong>Marini didattica</strong>
          <small>Trattato · edizione tipografica</small>
        </span>
      </a>
      ${
        module
          ? `<div class="t-crumb"><span aria-hidden="true">/</span><span class="t-crumb-track">${escapeHtml(TRACK_LABELS[module.track] ?? module.track)}</span><span class="t-crumb-title">${escapeHtml(module.title)}</span></div>`
          : ''
      }
      <div class="t-actions">
        ${versionMenuMarkup()}
        <button type="button" class="t-tool-btn t-justify-btn" data-justify-toggle aria-pressed="true" aria-label="Attiva o disattiva il testo giustificato">
          <span aria-hidden="true">≡</span><span class="t-btn-label">Giustificato</span>
        </button>
        <button type="button" class="t-tool-btn t-size-btn" data-size-cycle aria-label="Cambia dimensione del testo">
          <span aria-hidden="true">Aa</span><span data-size-label>100%</span>
        </button>
        <button type="button" class="t-tool-btn t-theme-btn" data-theme-toggle aria-label="Cambia tema">${themeButtonMarkup()}</button>
      </div>
    </div>
  </header>`;
}

function footerMarkup(): string {
  return `<footer class="t-footer">
    <div class="t-footer-inner">
      <span><strong>Marini didattica</strong> · Trattato</span>
      <span>EDIZIONE TRATTATO 1.0 · ${new Date().getFullYear()}</span>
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
      <section class="t-track" aria-labelledby="t-track-${track.slug}">
        <h2 class="t-track-title" id="t-track-${track.slug}">${escapeHtml(track.label)}</h2>
        <div class="t-module-list">
          ${modules
            .map(
              (module) => `<a href="/${module.id}/" class="t-module-row" data-link>
                <span class="t-row-num">${module.hasSections ? String(module.order).padStart(2, '0') : '···'}</span>
                <span class="t-row-main">
                  <strong>${escapeHtml(module.title)}</strong>
                  <span class="t-row-summary">${escapeHtml(module.summary)}</span>
                </span>
                <span class="t-row-meta">${
                  module.hasSections
                    ? `${module.stats.sections} sezioni · ${module.stats.details} approfondimenti · ${module.stats.readTime} min`
                    : 'In preparazione'
                }</span>
              </a>`,
            )
            .join('')}
        </div>
      </section>`,
    )
    .join('');

  return `<main id="contenuto" class="t-home">
    <section class="t-titlepage">
      <p class="t-eyebrow">Marini didattica · Trattato</p>
      <h1>Le dispense,<br /><em>come un libro.</em></h1>
      <p class="t-title-sub">${escapeHtml(content.site.description)}</p>
      <div class="t-title-rule" aria-hidden="true"></div>
      <p class="t-title-meta">${totalModules} moduli <span>·</span> ${totalSections} sezioni <span>·</span> ${totalDetails} approfondimenti</p>
    </section>

    <section class="t-contents" aria-label="Indice generale">
      <div class="t-contents-head">
        <h2>Indice generale</h2>
        <p>Testo giustificato con sillabazione, note, schede espandibili e formule.</p>
      </div>
      ${tracks}
    </section>
  </main>`;
}

function renderModule(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;

  if (!module.hasSections) {
    return `<main id="contenuto" class="t-module">
      <header class="t-module-head">
        <a href="/" class="t-back" data-link>← Indice generale</a>
        <p class="t-module-kicker">${escapeHtml(trackLabel)} · Modulo ${String(module.order).padStart(2, '0')}</p>
        <h1>${escapeHtml(module.title)}</h1>
        <p class="t-module-summary">${escapeHtml(module.summary)}</p>
      </header>
      <div class="t-empty">
        <p class="t-empty-tag">In preparazione</p>
        <div class="t-empty-body">${renderBlocks(module.preamble)}</div>
        <a href="/" class="t-end-link" data-link>← Torna a tutti i moduli</a>
      </div>
    </main>`;
  }

  const tocItems = module.sections
    .map(
      (section) =>
        `<li><a href="#${section.id}" data-toc-link="${section.id}"><span class="t-toc-num">${section.number}</span><span>${escapeHtml(section.title)}</span></a></li>`,
    )
    .join('');

  const sectionsHtml = module.sections
    .map((section) => {
      const groupsHtml = section.groups
        .map(
          (group) => `<section class="t-group" id="${group.id}">
            <h3><span class="t-h3-num">${group.number}</span>${group.titleHtml}</h3>
            <div class="t-group-body">${renderBlocks(group.blocks)}</div>
          </section>`,
        )
        .join('');

      return `<section class="t-section" id="${section.id}" data-t-section>
        <h2><span class="t-h2-num">${section.index}.</span>${section.titleHtml}</h2>
        ${
          section.lead.length > 0
            ? `<div class="t-lead">
                <span class="t-lead-label">In sintesi</span>
                <div class="t-lead-body">${renderBlocks(section.lead)}</div>
              </div>`
            : ''
        }
        ${groupsHtml}
      </section>`;
    })
    .join('');

  return `<main id="contenuto" class="t-module">
    <header class="t-module-head">
      <a href="/" class="t-back" data-link>← Indice generale</a>
      <p class="t-module-kicker">${escapeHtml(trackLabel)} · Modulo ${String(module.order).padStart(2, '0')}</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="t-module-summary">${escapeHtml(module.summary)}</p>
      <p class="t-module-meta">${module.stats.sections} sezioni <span>·</span> ${module.stats.details} approfondimenti <span>·</span> ${module.stats.readTime} min di lettura</p>
    </header>

    <details class="t-mobile-toc">
      <summary>Indice del modulo</summary>
      <ol>${tocItems}</ol>
    </details>

    <div class="t-layout">
      <aside class="t-sidebar" aria-label="Indice del modulo">
        <nav class="t-toc">
          <p class="t-toc-title">Indice</p>
          <ol class="t-toc-list">${tocItems}</ol>
        </nav>
      </aside>
      <article class="t-article">
        ${sectionsHtml}
        <nav class="t-end" aria-label="Fine del modulo">
          <a href="/" data-link>← Torna a tutti i moduli</a>
          <button type="button" class="t-top-btn" data-jump-top>Torna in cima ↑</button>
        </nav>
      </article>
    </div>
  </main>`;
}

let cleanup: (() => void) | null = null;
const app = document.getElementById('app')!;

function bindModulePage(): () => void {
  const main = document.querySelector<HTMLElement>('.t-module');
  if (!main) return () => {};

  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-t-section]'));
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const progress = document.querySelector<HTMLElement>('[data-t-progress]');
  let ticking = false;

  function update() {
    ticking = false;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 150) active = section;
    }
    if (active) {
      const id = active.id;
      for (const link of links) {
        const isActive = link.dataset.tocLink === id;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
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
    <div class="t-progress" aria-hidden="true"><span data-t-progress></span></div>
    ${headerMarkup(module)}
    ${module ? renderModule(module) : renderHome()}
    ${footerMarkup()}
  `;

  syncThemeButton();
  syncJustifyButton();
  syncSizeButton();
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
      const card = copyButton.closest('.t-code');
      const code = card?.querySelector('code')?.textContent ?? '';
      navigator.clipboard?.writeText(code).then(() => {
        const label = copyButton.querySelector<HTMLElement>('.t-copy-label');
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

    const sizeButton = target.closest<HTMLButtonElement>('[data-size-cycle]');
    if (sizeButton) {
      cycleSize();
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
