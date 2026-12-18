<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import { ArrowLeft, ChevronDown, Layers, Moon, Sun } from 'lucide-vue-next';
  import { content, TRACK_LABELS, type ModuleEntry } from '../lib/content';
  import { editionUrl, handleLink } from '../lib/router';
  import { theme, toggleTheme } from '../lib/theme';

  defineProps<{ module?: ModuleEntry }>();

  const groups = computed(() =>
    [
      { id: 'v3', label: 'Versioni 3.0' },
      { id: 'v2', label: 'Versioni 2.0' },
      { id: 'family', label: 'Figli di Atlante e Officina' },
      { id: 'full', label: 'Fullscreen' },
      { id: 'new', label: 'Primi esperimenti' },
      { id: 'base', label: 'Edizioni 1.0' },
    ].map((group) => ({
      ...group,
      editions: content.editions.filter((edition) => edition.group === group.id),
    })),
  );

  const currentPort = window.location.port;
  const menuEl = ref<HTMLDetailsElement | null>(null);

  function closeMenu() {
    menuEl.value?.removeAttribute('open');
  }

  function syncEditionHref(event: Event, port: number) {
    if (event.currentTarget instanceof HTMLAnchorElement) {
      event.currentTarget.href = editionUrl(port);
    }
  }

  function onEditionClick(event: MouseEvent, port: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu();
    window.location.href = editionUrl(port);
  }

  function onDocumentClick(event: MouseEvent) {
    const menu = menuEl.value;
    if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
      menu.removeAttribute('open');
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && menuEl.value?.open) closeMenu();
  }

  onMounted(() => {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
  });

  onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onKeyDown);
  });
</script>

<template>
  <header class="q-header">
    <div class="q-header-inner">
      <a href="/" class="q-brand" @click="handleLink($event, '/')">
        <span class="q-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
            <rect x="5" y="3" width="14" height="18" rx="2.5" />
            <path d="M9 8h6M9 12h6M9 16h4" />
          </svg>
        </span>
        <span class="q-brand-copy">
          <strong>Marini didattica</strong>
          <small>Quaderno · edizione cartacea</small>
        </span>
      </a>

      <div v-if="module" class="q-crumb">
        <span aria-hidden="true">/</span>
        <span class="q-crumb-track">{{ TRACK_LABELS[module.track] }}</span>
        <span class="q-crumb-title">{{ module.title }}</span>
      </div>

      <div class="q-header-actions">
        <details class="q-version-menu" ref="menuEl">
          <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
            <Layers :size="15" />
            <span class="q-vm-label">Versioni</span>
            <ChevronDown :size="13" class="q-vm-chevron" />
          </summary>
          <div class="q-version-panel">
            <div v-for="group in groups" :key="group.id" class="q-version-group">
              <template v-if="group.editions.length > 0">
                <p class="q-version-group-label">{{ group.label }}</p>
                <a
                  v-for="edition in group.editions"
                  :key="edition.id"
                  class="q-version-item"
                  :class="{ 'is-current': currentPort === String(edition.port) }"
                  :href="editionUrl(edition.port)"
                  @mousedown="syncEditionHref($event, edition.port)"
                  @click="onEditionClick($event, edition.port)"
                >
                  <span class="q-version-item-main">
                    <strong>{{ edition.name }}</strong>
                    <small>{{ edition.version }}</small>
                  </span>
                  <span class="q-version-item-tag">{{ edition.tagline }}</span>
                  <span class="q-version-now">attuale</span>
                </a>
              </template>
            </div>
          </div>
        </details>

        <a
          v-if="module"
          href="/"
          class="q-home-link"
          aria-label="Tutti i moduli"
          @click="handleLink($event, '/')"
        >
          <ArrowLeft :size="15" />
          <span>Tutti i moduli</span>
        </a>
        <button
          type="button"
          class="q-theme-btn"
          @click="toggleTheme"
          :aria-label="theme === 'dark' ? 'Passa al tema carta' : 'Passa al tema notte'"
        >
          <Sun v-if="theme === 'dark'" :size="17" />
          <Moon v-else :size="17" />
          <span>{{ theme === 'dark' ? 'Carta' : 'Notte' }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
