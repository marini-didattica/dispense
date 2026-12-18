<script lang="ts">
  import { content, findModule } from './lib/content';
  import { routePath } from './lib/router';
  import Header from './components/Header.svelte';
  import Home from './components/Home.svelte';
  import ModuleReader from './components/ModuleReader.svelte';

  let normalized = $derived($routePath.replace(/^\/+|\/+$/g, ''));
  let module = $derived(normalized ? findModule(normalized) : undefined);

  $effect(() => {
    document.title = module
      ? `${module.title} — ${content.site.name}`
      : `Dispense — ${content.site.name}`;
  });
</script>

<a class="skip-link" href="#contenuto">Vai al contenuto</a>
<Header {module} />

{#if module}
  {#key module.id}
    <ModuleReader {module} />
  {/key}
{:else}
  <Home />
{/if}

<footer class="f-footer">
  <div class="f-footer-inner">
    <span><strong>Marini didattica</strong> · Dispense per studiare con chiarezza</span>
    <span>Edizione <strong>Focus 2.0</strong> · {new Date().getFullYear()}</span>
  </div>
</footer>
