<script setup lang="ts">
  import { computed, watchEffect } from 'vue';
  import Home from './components/Home.vue';
  import ModuleReader from './components/ModuleReader.vue';
  import SiteHeader from './components/SiteHeader.vue';
  import { content, findModule } from './lib/content';
  import { routePath } from './lib/router';

  const normalized = computed(() => routePath.value.replace(/^\/+|\/+$/g, ''));
  const module = computed(() => (normalized.value ? findModule(normalized.value) : undefined));

  watchEffect(() => {
    document.title = module.value
      ? `${module.value.title} — ${content.site.name}`
      : `Dispense — ${content.site.name}`;
  });
</script>

<template>
  <a class="skip-link" href="#contenuto">Vai al contenuto</a>
  <SiteHeader :module="module" />

  <ModuleReader v-if="module" :key="module.id" :module="module" />
  <Home v-else />

  <footer class="q-footer">
    <div class="q-footer-inner">
      <span><strong>Marini didattica</strong> · Dispense per studiare con chiarezza</span>
      <span>Edizione <strong>Quaderno</strong> · {{ new Date().getFullYear() }}</span>
    </div>
  </footer>
</template>
