<script lang="ts">
  import { tick } from 'svelte';
  import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Check,
    Clock,
    Layers,
    Sparkles,
  } from 'lucide-svelte';
  import {
    TRACK_HUES,
    TRACK_LABELS,
    hueForSection,
    type ModuleEntry,
  } from '../lib/content';
  import { handleLinkClick } from '../lib/router';
  import { renderBlocks } from '../lib/render';

  let { module }: { module: ModuleEntry } = $props();

  const initialHash = decodeURIComponent(window.location.hash.slice(1));
  let activeId = $state(
    module.sections.find((section) => section.id === initialHash)?.id ??
      module.sections[0]?.id ??
      '',
  );

  let activeIndex = $derived(
    Math.max(0, module.sections.findIndex((section) => section.id === activeId)),
  );
  let activeSection = $derived(module.sections[activeIndex] ?? module.sections[0]);
  let total = $derived(module.sections.length);
  let totalLabel = $derived(String(total).padStart(2, '0'));
  let previous = $derived(module.sections[activeIndex - 1]);
  let next = $derived(module.sections[activeIndex + 1]);
  let trackLabel = $derived(TRACK_LABELS[module.track] ?? module.track);
  let trackHue = $derived(TRACK_HUES[module.track] ?? 205);
  let activeHue = $derived(activeSection ? hueForSection(activeSection) : trackHue);

  async function selectSection(id: string) {
    if (id === activeId) return;
    activeId = id;
    window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
    await tick();
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }
</script>

<main id="contenuto" class="f-module">
  <header class="f-module-head" style={`--hue:${trackHue}`}>
    <a href="/" class="f-back" onclick={(event) => handleLinkClick(event, '/')}>
      <ArrowLeft size={16} /> Tutti i moduli
    </a>
    <span class="f-track-pill">{trackLabel}</span>
    <h1>{module.title}</h1>
    <p class="f-module-summary">{module.summary}</p>
    {#if module.hasSections}
      <div class="f-module-stats">
        <span><Layers size={15} /> {module.stats.sections} sezioni</span>
        <span><BookOpen size={15} /> {module.stats.details} approfondimenti</span>
        <span><Clock size={15} /> {module.stats.readTime} min</span>
      </div>
    {/if}
  </header>

  {#if module.hasSections && activeSection}
    <div class="f-reader">
      <aside class="f-sidebar" aria-label="Percorso del modulo">
        <p class="f-sidebar-title">Percorso del modulo</p>
        <ol class="f-stepper">
          {#each module.sections as section, index}
            <li class="f-step" class:is-done={index < activeIndex} style={`--hue:${hueForSection(section)}`}>
              <button
                type="button"
                class="f-step-btn"
                class:is-active={section.id === activeSection.id}
                aria-current={section.id === activeSection.id ? 'step' : undefined}
                onclick={() => selectSection(section.id)}
              >
                <span class="f-step-num" aria-hidden="true">
                  {#if index < activeIndex}
                    <Check size={14} strokeWidth={3} />
                  {:else}
                    {section.number}
                  {/if}
                </span>
                <span class="f-step-label">{section.title}</span>
              </button>
            </li>
          {/each}
        </ol>
        <div class="f-side-progress">
          <div class="f-side-progress-text">
            <span>Sezione {activeIndex + 1} di {total}</span>
            <span>{Math.round(((activeIndex + 1) / total) * 100)}%</span>
          </div>
          <div class="f-side-progress-track" aria-hidden="true">
            <span style={`width:${((activeIndex + 1) / total) * 100}%`}></span>
          </div>
        </div>
      </aside>

      <div class="f-content">
        <div class="f-mobile-steps" aria-label="Sezioni del modulo">
          <div class="f-mobile-steps-scroll">
            {#each module.sections as section}
              <button
                type="button"
                class="f-mobile-step"
                class:is-active={section.id === activeSection.id}
                aria-current={section.id === activeSection.id ? 'step' : undefined}
                style={`--hue:${hueForSection(section)}`}
                onclick={() => selectSection(section.id)}
              >
                <span>{section.number}</span>
                {section.title}
              </button>
            {/each}
          </div>
        </div>

        <section class="f-section" id={activeSection.id} style={`--hue:${activeHue}`}>
          <header class="f-section-head">
            <div class="f-section-num" aria-hidden="true">{activeSection.number}</div>
            <div class="f-section-titles">
              <p class="f-section-kicker">Sezione {activeSection.number} di {totalLabel}</p>
              <h2>{@html activeSection.titleHtml}</h2>
            </div>
          </header>

          {#if activeSection.lead.length > 0}
            <div class="f-lead">
              <div class="f-lead-head">
                <span class="f-lead-badge"><Sparkles size={15} /> In breve</span>
                <span class="f-lead-hint">L'essenziale di questa sezione</span>
              </div>
              <div class="f-lead-content">{@html renderBlocks(activeSection.lead)}</div>
            </div>
          {/if}

          <div class="f-groups">
            {#each activeSection.groups as group}
              <section class="f-group" id={group.id} aria-labelledby={`${group.id}-title`}>
                <header class="f-group-head">
                  <span class="f-group-num" aria-hidden="true">{group.number}</span>
                  <h3 id={`${group.id}-title`}>{@html group.titleHtml}</h3>
                </header>
                <div class="f-group-body">{@html renderBlocks(group.blocks)}</div>
              </section>
            {/each}
          </div>
        </section>

        <nav class="f-step-nav" aria-label="Navigazione tra le sezioni">
          {#if previous}
            <button
              type="button"
              class="f-step-link f-step-prev"
              onclick={() => selectSection(previous.id)}
            >
              <ArrowLeft size={20} />
              <span>
                <small>Sezione precedente</small>
                <strong>{previous.number} · {previous.title}</strong>
              </span>
            </button>
          {:else}
            <a href="/" class="f-step-link f-step-prev" onclick={(event) => handleLinkClick(event, '/')}>
              <ArrowLeft size={20} />
              <span>
                <small>Torna all'inizio</small>
                <strong>Tutti i moduli</strong>
              </span>
            </a>
          {/if}

          {#if next}
            <button
              type="button"
              class="f-step-link f-step-next"
              onclick={() => selectSection(next.id)}
            >
              <span>
                <small>Sezione successiva</small>
                <strong>{next.number} · {next.title}</strong>
              </span>
              <ArrowRight size={20} />
            </button>
          {:else}
            <a href="/" class="f-step-link f-step-next f-step-done" onclick={(event) => handleLinkClick(event, '/')}>
              <span>
                <small>Modulo concluso</small>
                <strong>Torna a tutti i moduli</strong>
              </span>
              <Check size={20} />
            </a>
          {/if}
        </nav>
      </div>
    </div>
  {:else}
    <div class="f-empty">
      <span class="f-empty-badge">In preparazione</span>
      <div class="f-empty-body">{@html renderBlocks(module.preamble)}</div>
      <a href="/" class="f-btn-primary" onclick={(event) => handleLinkClick(event, '/')}>
        <ArrowLeft size={17} /> Torna a tutti i moduli
      </a>
    </div>
  {/if}
</main>
