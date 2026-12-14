<script lang="ts">
  import { onMount } from 'svelte';
  import { ChevronRight } from '@lucide/svelte';

  interface Heading {
    depth: number;
    slug: string;
    text: string;
  }

  interface OutlineItem extends Heading {
    parentSlug: string | null;
    hasChildren: boolean;
  }

  let { headings }: { headings: Heading[] } = $props();

  const items: OutlineItem[] = $derived.by(() => {
    const flat = headings.filter((heading) => heading.depth > 1);
    const stack: Heading[] = [];

    const withParents = flat.map((heading) => {
      while (stack.length > 0 && stack[stack.length - 1].depth >= heading.depth) {
        stack.pop();
      }

      const parentSlug = stack.length > 0 ? stack[stack.length - 1].slug : null;
      stack.push(heading);

      return { ...heading, parentSlug, hasChildren: false };
    });

    const parents = new Set(
      withParents.map((item) => item.parentSlug).filter((slug): slug is string => Boolean(slug)),
    );

    return withParents.map((item) => ({ ...item, hasChildren: parents.has(item.slug) }));
  });

  const parentBySlug = $derived(
    Object.fromEntries(items.map((item) => [item.slug, item.parentSlug])) as Record<
      string,
      string | null
    >,
  );

  let openSections = $state<Record<string, boolean>>({});
  let activeSlug = $state('');

  function isOpen(slug: string): boolean {
    return openSections[slug] !== false;
  }

  function toggle(event: MouseEvent, slug: string): void {
    event.preventDefault();
    event.stopPropagation();
    openSections[slug] = !isOpen(slug);
  }

  function isVisible(item: OutlineItem): boolean {
    let parent = item.parentSlug;
    const visited = new Set<string>();

    while (parent && !visited.has(parent)) {
      visited.add(parent);
      if (!isOpen(parent)) return false;
      parent = parentBySlug[parent] ?? null;
    }

    return true;
  }

  onMount(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            activeSlug = entry.target.id;
            break;
          }
        }
      },
      { rootMargin: '-12% 0% -75% 0%' },
    );

    for (const heading of headings) {
      const element = document.getElementById(heading.slug);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  });
</script>

{#if items.length > 0}
  <nav class="page-outline" aria-label="Indice della pagina">
    <p class="outline-heading">In questa pagina</p>
    <ul class="outline-list">
      {#each items as item (item.slug)}
        {#if isVisible(item)}
          <li class="outline-item" style={`--outline-depth: ${Math.max(0, item.depth - 2)}`}>
            <div class:active={item.slug === activeSlug} class="outline-row">
              {#if item.hasChildren}
                <button
                  type="button"
                  class="outline-toggle"
                  aria-label={isOpen(item.slug)
                    ? `Comprimi ${item.text}`
                    : `Espandi ${item.text}`}
                  aria-expanded={isOpen(item.slug)}
                  onclick={(event) => toggle(event, item.slug)}
                >
                  <ChevronRight
                    size={14}
                    class={`outline-chevron ${isOpen(item.slug) ? 'is-open' : ''}`}
                  />
                </button>
              {:else}
                <span class="outline-toggle-spacer" aria-hidden="true"></span>
              {/if}

              <a
                href={`#${item.slug}`}
                class="outline-link"
                aria-current={item.slug === activeSlug ? 'location' : undefined}
              >
                {item.text}
              </a>
            </div>
          </li>
        {/if}
      {/each}
    </ul>
  </nav>
{/if}

<style>
  .outline-heading {
    margin-bottom: 0.6rem;
    color: var(--color-text-secondary);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .outline-list {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .outline-row {
    display: flex;
    align-items: flex-start;
    gap: 0.15rem;
    margin-left: calc(var(--outline-depth) * 0.7rem);
    border-radius: var(--radius-sm);
    transition: background-color var(--transition-fast);
  }

  .outline-row:hover {
    background: var(--color-bg-secondary);
  }

  .outline-row.active {
    background: var(--color-bg-secondary);
  }

  .outline-toggle,
  .outline-toggle-spacer {
    display: flex;
    width: 1.25rem;
    height: 1.5rem;
    flex: 0 0 1.25rem;
    align-items: center;
    justify-content: center;
    margin-top: 0.05rem;
  }

  .outline-toggle {
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    cursor: pointer;
  }

  .outline-toggle:hover {
    color: var(--color-text);
  }

  .outline-chevron {
    transition: transform var(--transition-fast);
  }

  .outline-chevron.is-open {
    transform: rotate(90deg);
  }

  .outline-link {
    min-width: 0;
    padding: 0.15rem 0.35rem 0.15rem 0.1rem;
    color: var(--color-text-secondary);
    font-size: 0.84rem;
    line-height: 1.45;
    text-decoration: none;
  }

  .outline-link:hover {
    color: var(--color-text);
  }

  .outline-row.active .outline-link {
    color: var(--color-text);
    font-weight: 600;
  }

  @media (prefers-reduced-motion: reduce) {
    .outline-chevron {
      transition: none;
    }
  }
</style>
