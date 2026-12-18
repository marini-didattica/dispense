<script lang="ts">
  import { tick } from 'svelte';
  import { Home, Moon, SlidersHorizontal, Sun } from 'lucide-svelte';
  import { settings, type ThemeName } from '../lib/settings';
  import { handleLinkClick } from '../lib/router';
  import { TRACK_LABELS, type ModuleEntry } from '../lib/content';
  import SettingsPanel from './SettingsPanel.svelte';
  import VersionMenu from './VersionMenu.svelte';

  let { module = undefined }: { module?: ModuleEntry } = $props();

  let panelOpen = $state(false);
  let settingsTrigger: HTMLButtonElement | null = null;

  const themeLabels: Record<ThemeName, string> = {
    light: 'chiaro',
    sepia: 'seppia',
    dark: 'scuro',
  };

  function quickTheme() {
    const order: ThemeName[] = ['light', 'sepia', 'dark'];
    const next = order[(order.indexOf($settings.theme) + 1) % order.length];
    settings.update((current) => ({ ...current, theme: next }));
  }

  async function openPanel() {
    panelOpen = true;
    await tick();
    document.querySelector<HTMLElement>('.f-settings-panel .f-icon-btn')?.focus();
  }

  async function closePanel() {
    panelOpen = false;
    await tick();
    settingsTrigger?.focus();
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape' && panelOpen) closePanel();
  }}
/>

<header class="f-header">
  <div class="f-header-inner">
    <a href="/" class="f-brand" onclick={(event) => handleLinkClick(event, '/')}>
      <span class="f-brand-mark" aria-hidden="true">M</span>
      <span class="f-brand-copy">
        <strong>Marini didattica</strong>
        <small>Focus 2.0 · lettura facilitata</small>
      </span>
    </a>

    {#if module}
      <div class="f-crumb">
        <span aria-hidden="true">/</span>
        <span class="f-crumb-track">{TRACK_LABELS[module.track]}</span>
        <span class="f-crumb-title">{module.title}</span>
      </div>
    {/if}

    <div class="f-header-actions">
      <VersionMenu />
      {#if module}
        <a
          href="/"
          class="f-home-link"
          aria-label="Tutti i moduli"
          onclick={(event) => handleLinkClick(event, '/')}
        >
          <Home size={16} />
          <span>Moduli</span>
        </a>
      {/if}
      <button
        type="button"
        class="f-settings-btn"
        bind:this={settingsTrigger}
        onclick={openPanel}
        aria-label="Preferenze di lettura"
        aria-haspopup="dialog"
        aria-expanded={panelOpen}
      >
        <span class="f-aa" aria-hidden="true">Aa</span>
        <span class="f-settings-label">Testo e lettura</span>
        <SlidersHorizontal size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        class="f-icon-btn"
        onclick={quickTheme}
        aria-label={`Cambia tema, attuale: ${themeLabels[$settings.theme]}`}
      >
        {#if $settings.theme === 'dark'}
          <Sun size={19} />
        {:else}
          <Moon size={19} />
        {/if}
      </button>
    </div>
  </div>
</header>

<SettingsPanel open={panelOpen} onclose={closePanel} />
