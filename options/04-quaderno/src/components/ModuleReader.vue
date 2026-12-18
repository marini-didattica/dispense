<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import {
    ArrowLeft,
    BookOpen,
    Clock,
    Layers,
    Sparkles,
  } from 'lucide-vue-next';
  import {
    TRACK_HUES,
    TRACK_LABELS,
    hueForSection,
    type ModuleEntry,
  } from '../lib/content';
  import { handleLink } from '../lib/router';
  import { renderBlocks } from '../lib/render';

  const props = defineProps<{ module: ModuleEntry }>();

  const trackLabel = computed(() => TRACK_LABELS[props.module.track] ?? props.module.track);
  const trackHue = computed(() => TRACK_HUES[props.module.track] ?? 32);

  const renderedSections = computed(() =>
    props.module.sections.map((section) => ({
      ...section,
      hue: hueForSection(section),
      leadHtml: renderBlocks(section.lead),
      groups: section.groups.map((group) => ({
        ...group,
        blocksHtml: renderBlocks(group.blocks),
      })),
    })),
  );

  const preambleHtml = computed(() => renderBlocks(props.module.preamble));

  const activeId = ref(props.module.sections[0]?.id ?? '');
  const activeIndex = computed(() =>
    Math.max(0, renderedSections.value.findIndex((section) => section.id === activeId.value)),
  );
  const activeSection = computed(() => renderedSections.value[activeIndex.value]);
  const progress = ref(0);
  const mobileTabs = ref<HTMLElement | null>(null);

  let ticking = false;

  function updateOnScroll() {
    ticking = false;
    const pages = Array.from(document.querySelectorAll<HTMLElement>('[data-q-section]'));
    if (pages.length > 0) {
      let current = pages[0];
      for (const page of pages) {
        if (page.getBoundingClientRect().top <= 160) current = page;
      }
      activeId.value = current.id;
    }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateOnScroll);
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollToSection(id: string) {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    activeId.value = id;
    window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    window.history.replaceState(null, '', window.location.pathname);
  }

  watch(activeId, async (id) => {
    await nextTick();
    const container = mobileTabs.value;
    const activeTab = container?.querySelector<HTMLElement>('.q-mobile-tab.is-active');
    if (!container || !activeTab) return;
    if (container.scrollWidth <= container.clientWidth) return;
    container.scrollTo({
      left: activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  });

  onMounted(async () => {
    await nextTick();
    window.addEventListener('scroll', onScroll, { passive: true });
    updateOnScroll();
    if (window.location.hash) {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      const target = document.getElementById(hash);
      if (target?.hasAttribute('data-q-section')) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        activeId.value = target.id;
      }
    }
  });

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll);
  });
</script>

<template>
  <main id="contenuto" class="q-module">
    <header class="q-module-head" :style="`--hue:${trackHue}`">
      <a href="/" class="q-back" @click="handleLink($event, '/')">
        <ArrowLeft :size="16" /> Tutti i moduli
      </a>
      <span class="q-track-tag">{{ trackLabel }}</span>
      <h1>{{ module.title }}</h1>
      <p class="q-module-summary">{{ module.summary }}</p>
      <div v-if="module.hasSections" class="q-module-stats">
        <span><Layers :size="15" /> {{ module.stats.sections }} capitoli</span>
        <span><BookOpen :size="15" /> {{ module.stats.details }} approfondimenti</span>
        <span><Clock :size="15" /> {{ module.stats.readTime }} min</span>
      </div>
    </header>

    <template v-if="module.hasSections && renderedSections.length > 0">
      <div class="q-mobile-tabs-wrap">
        <div ref="mobileTabs" class="q-mobile-tabs" aria-label="Capitoli del modulo">
          <button
            v-for="section in renderedSections"
            :key="section.id"
            type="button"
            class="q-mobile-tab"
            :class="{ 'is-active': section.id === activeId }"
            :style="`--hue:${section.hue}`"
            :aria-current="section.id === activeId ? 'location' : undefined"
            @click="scrollToSection(section.id)"
          >
            <span class="q-mobile-num">{{ section.number }}</span>
            {{ section.title }}
          </button>
        </div>
      </div>

      <div class="q-reader">
        <article class="q-pages">
          <section
            v-for="section in renderedSections"
            :id="section.id"
            :key="section.id"
            class="q-page"
            :style="`--hue:${section.hue}`"
            data-q-section
          >
            <span class="q-page-tab" aria-hidden="true">Sez. {{ section.number }}</span>

            <header class="q-page-head">
              <span class="q-page-num" aria-hidden="true">{{ section.number }}</span>
              <div class="q-page-titles">
                <p class="q-page-kicker">
                  Capitolo {{ section.number }} <span aria-hidden="true">·</span> di
                  {{ String(module.stats.sections).padStart(2, '0') }}
                </p>
                <h2 v-html="section.titleHtml"></h2>
              </div>
            </header>

            <div v-if="section.lead.length > 0" class="q-note">
              <span class="q-note-tape" aria-hidden="true"></span>
              <div class="q-note-head">
                <span class="q-note-label"><Sparkles :size="15" /> In sintesi</span>
                <span class="q-note-hint">L'idea chiave del capitolo</span>
              </div>
              <div class="q-note-body" v-html="section.leadHtml"></div>
            </div>

            <div v-if="section.groups.length > 0" class="q-groups">
              <section
                v-for="group in section.groups"
                :id="group.id"
                :key="group.id"
                class="q-group"
                :aria-labelledby="`${group.id}-title`"
              >
                <header class="q-group-head">
                  <span class="q-group-num" aria-hidden="true">{{ group.number }}</span>
                  <h3 :id="`${group.id}-title`" v-html="group.titleHtml"></h3>
                </header>
                <div class="q-group-body" v-html="group.blocksHtml"></div>
              </section>
            </div>

            <footer class="q-page-foot">
              <span>Pagina {{ section.index }} di {{ module.stats.sections }}</span>
              <button type="button" class="q-page-top" @click="scrollToTop">
                Torna all'inizio <span aria-hidden="true">↑</span>
              </button>
            </footer>
          </section>

          <nav class="q-pager" aria-label="Fine del modulo">
            <a href="/" class="q-pager-home" @click="handleLink($event, '/')">
              <ArrowLeft :size="17" /> Torna a tutti i moduli
            </a>
          </nav>
        </article>

        <aside class="q-rail" aria-label="Indice del quaderno">
          <p class="q-rail-title">Indice</p>
          <nav class="q-rail-tabs">
            <button
              v-for="section in renderedSections"
              :key="section.id"
              type="button"
              class="q-rail-tab"
              :class="{ 'is-active': section.id === activeId }"
              :style="`--hue:${section.hue}`"
              :aria-current="section.id === activeId ? 'location' : undefined"
              @click="scrollToSection(section.id)"
            >
              <span class="q-rail-num">{{ section.number }}</span>
              <span class="q-rail-label">{{ section.title }}</span>
            </button>
          </nav>
          <div class="q-rail-foot">
            <div class="q-rail-progress-text">
              <span>Pagina {{ activeSection?.number ?? '01' }} / {{ String(module.stats.sections).padStart(2, '0') }}</span>
              <span>{{ Math.round(progress * 100) }}%</span>
            </div>
            <div class="q-rail-progress" aria-hidden="true">
              <span :style="{ width: `${progress * 100}%` }"></span>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <template v-else>
      <div class="q-empty">
        <span class="q-empty-badge">In preparazione</span>
        <div class="q-empty-body" v-html="preambleHtml"></div>
        <a href="/" class="q-back-home" @click="handleLink($event, '/')">
          <ArrowLeft :size="16" /> Torna a tutti i moduli
        </a>
      </div>
    </template>

    <div class="q-scroll-progress" aria-hidden="true">
      <span :style="{ width: `${progress * 100}%` }"></span>
    </div>
  </main>
</template>
