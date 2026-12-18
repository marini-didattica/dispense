<script setup lang="ts">
  import { computed } from 'vue';
  import { ArrowRight, Clock, Layers, Sparkles } from 'lucide-vue-next';
  import { content, modulesByTrack, TRACK_HUES } from '../lib/content';
  import { handleLink } from '../lib/router';

  const groups = computed(() => modulesByTrack());
  const totalModules = computed(() => content.modules.length);
  const totalSections = computed(() =>
    content.modules.reduce((sum, module) => sum + module.stats.sections, 0),
  );
  const totalDetails = computed(() =>
    content.modules.reduce((sum, module) => sum + module.stats.details, 0),
  );
</script>

<template>
  <main id="contenuto" class="q-home">
    <section class="q-hero">
      <div class="q-hero-copy">
        <p class="q-eyebrow"><span aria-hidden="true"></span> Quaderno di appunti · edizione cartacea</p>
        <h1>Le dispense,<br /><em>pagina dopo pagina.</em></h1>
        <p class="q-hero-sub">{{ content.site.description }}</p>
        <div class="q-hero-meta" aria-label="Contenuti del sito">
          <div><strong>{{ totalModules }}</strong><span>moduli</span></div>
          <div><strong>{{ totalSections }}</strong><span>capitoli</span></div>
          <div><strong>{{ totalDetails }}</strong><span>schede</span></div>
        </div>
      </div>

      <aside class="q-desk" aria-label="Come leggere il quaderno">
        <div class="q-sheet q-sheet--back" aria-hidden="true"></div>
        <div class="q-sheet q-sheet--front">
          <span class="q-tape q-tape--gold" aria-hidden="true"></span>
          <p class="q-sheet-hand">Promemoria</p>
          <h2>Come si legge?</h2>
          <ul>
            <li>
              <span class="q-check" aria-hidden="true"></span>
              <span>Ogni capitolo ha il suo <strong>colore</strong> e la sua <strong>linguetta</strong>.</span>
            </li>
            <li>
              <span class="q-check" aria-hidden="true"></span>
              <span>La nota gialla <strong>«In sintesi»</strong> raccoglie l'idea chiave del capitolo.</span>
            </li>
            <li>
              <span class="q-check" aria-hidden="true"></span>
              <span>Le <strong>schede</strong> si aprono solo quando ti servono.</span>
            </li>
          </ul>
          <p class="q-sheet-sign">Buono studio!</p>
        </div>
      </aside>
    </section>

    <section class="q-tracks" aria-label="Elenco dei moduli">
      <div class="q-tracks-head">
        <h2>Indice dei moduli</h2>
        <p>Scegli un argomento e sfoglia il quaderno.</p>
      </div>

      <section
        v-for="({ track, modules }, trackIndex) in groups"
        :key="track.slug"
        class="q-track"
        :style="`--hue:${TRACK_HUES[track.slug] ?? 32}`"
        :aria-labelledby="`q-track-${track.slug}`"
      >
        <div class="q-track-head">
          <span class="q-track-index" aria-hidden="true">{{ String(trackIndex + 1).padStart(2, '0') }}</span>
          <h3 :id="`q-track-${track.slug}`">{{ track.label }}</h3>
          <span class="q-track-line" aria-hidden="true"></span>
          <span class="q-track-count">{{ modules.length }} {{ modules.length === 1 ? 'modulo' : 'moduli' }}</span>
        </div>

        <div class="q-module-grid">
          <a
            v-for="module in modules"
            :key="module.id"
            :href="`/${module.id}/`"
            class="q-module-card"
            @click="handleLink($event, `/${module.id}/`)"
          >
            <div class="q-card-top">
              <span class="q-card-num">
                {{ module.hasSections ? String(module.order).padStart(2, '0') : '···' }}
              </span>
              <span class="q-card-tag">{{ module.hasSections ? 'Modulo' : 'In arrivo' }}</span>
              <span class="q-card-arrow" aria-hidden="true"><ArrowRight :size="17" /></span>
            </div>
            <h3>{{ module.title }}</h3>
            <p>{{ module.summary }}</p>
            <div class="q-card-meta">
              <template v-if="module.hasSections">
                <span><Layers :size="14" /> {{ module.stats.sections }} capitoli</span>
                <span><Sparkles :size="14" /> {{ module.stats.details }} schede</span>
                <span><Clock :size="14" /> {{ module.stats.readTime }} min</span>
              </template>
              <span v-else>Pubblicazione in arrivo</span>
            </div>
          </a>
        </div>
      </section>
    </section>
  </main>
</template>
