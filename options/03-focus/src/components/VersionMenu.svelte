<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronDown, Layers } from 'lucide-svelte';
  import { content, type Edition } from '../lib/content';
  import { editionUrl } from '../lib/router';

  const groups: { id: Edition['group']; label: string }[] = [
    { id: 'v3', label: 'Versioni 3.0' },
    { id: 'v2', label: 'Versioni 2.0' },
    { id: 'family', label: 'Figli di Atlante e Officina' },
    { id: 'full', label: 'Fullscreen' },
    { id: 'new', label: 'Primi esperimenti' },
    { id: 'base', label: 'Edizioni 1.0' },
  ];

  let menuEl: HTMLDetailsElement | null = $state(null);
  const currentPort = window.location.port;

  function closeMenu() {
    if (menuEl) menuEl.open = false;
  }

  onMount(() => {
    function onClick(event: MouseEvent) {
      if (menuEl?.open && event.target instanceof Node && !menuEl.contains(event.target)) {
        menuEl.open = false;
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && menuEl?.open) {
        menuEl.open = false;
      }
    }
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

<details class="f-version-menu" bind:this={menuEl}>
  <summary aria-label="Cambia versione del sito" title="Cambia versione del sito">
    <Layers size={15} />
    <span class="f-vm-label">Versioni</span>
    <ChevronDown size={13} class="f-vm-chevron" />
  </summary>
  <div class="f-version-panel">
    {#each groups as group}
      {@const editions = content.editions.filter((edition) => edition.group === group.id)}
      {#if editions.length > 0}
        <div class="f-version-group">
          <p class="f-version-group-label">{group.label}</p>
          {#each editions as edition}
            <a
              class="f-version-item"
              class:is-current={currentPort === String(edition.port)}
              href={editionUrl(edition.port)}
              onmousedown={(event) => {
                if (event.currentTarget instanceof HTMLAnchorElement) {
                  event.currentTarget.href = editionUrl(edition.port);
                }
              }}
              onclick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                window.location.href = editionUrl(edition.port);
                closeMenu();
              }}
            >
              <span class="f-version-item-main">
                <strong>{edition.name}</strong>
                <small>{edition.version}</small>
              </span>
              <span class="f-version-item-tag">{edition.tagline}</span>
              <span class="f-version-now">attuale</span>
            </a>
          {/each}
        </div>
      {/if}
    {/each}
  </div>
</details>
