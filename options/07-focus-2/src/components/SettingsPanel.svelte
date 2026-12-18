<script lang="ts">
  import { AlignJustify, AlignLeft, Palette, RotateCcw, Type, X } from 'lucide-svelte';
  import { settings, type AlignName, type FontName, type Settings, type SizeName, type SpacingName, type ThemeName } from '../lib/settings';

  let { open, onclose }: { open: boolean; onclose: () => void } = $props();

  const themes: { value: ThemeName; label: string; hint: string }[] = [
    { value: 'light', label: 'Chiaro', hint: 'Bianco caldo' },
    { value: 'sepia', label: 'Seppia', hint: 'Carta' },
    { value: 'dark', label: 'Scuro', hint: 'Notte' },
  ];

  const fonts: { value: FontName; label: string; hint: string }[] = [
    { value: 'atkinson', label: 'Atkinson', hint: 'Alta leggibilità' },
    { value: 'dyslexic', label: 'OpenDyslexic', hint: 'Per dislessia' },
    { value: 'system', label: 'Sistema', hint: 'Font del dispositivo' },
  ];

  const sizes: { value: SizeName; label: string }[] = [
    { value: 1, label: 'Piccolo' },
    { value: 2, label: 'Medio' },
    { value: 3, label: 'Grande' },
    { value: 4, label: 'Maxi' },
  ];

  const spacings: { value: SpacingName; label: string }[] = [
    { value: 'normal', label: 'Normale' },
    { value: 'wide', label: 'Ampia' },
    { value: 'extra', label: 'Molto ampia' },
  ];

  const aligns: { value: AlignName; label: string; hint: string }[] = [
    { value: 'left', label: 'A bandiera', hint: 'Più facile per dislessia' },
    { value: 'justify', label: 'Giustificato', hint: 'Stile LaTeX, con sillabazione' },
  ];

  function update(partial: Partial<Settings>) {
    settings.update((current) => ({ ...current, ...partial }));
  }

  function reset() {
    settings.set({ theme: 'light', font: 'atkinson', size: 2, spacing: 'normal', align: 'left' });
  }
</script>

{#if open}
  <button type="button" class="f-settings-backdrop" aria-label="Chiudi le preferenze" onclick={onclose}></button>
  <aside class="f-settings-panel" role="dialog" aria-modal="true" aria-labelledby="f-settings-title">
    <div class="f-settings-head">
      <div>
        <h2 id="f-settings-title">Preferenze di lettura</h2>
        <p>Scegli come vuoi leggere: le modifiche si applicano subito a tutte le pagine.</p>
      </div>
      <button type="button" class="f-icon-btn" onclick={onclose} aria-label="Chiudi le preferenze">
        <X size={20} />
      </button>
    </div>

    <div class="f-settings-body">
      <section class="f-option" aria-labelledby="opt-theme">
        <div class="f-option-head">
          <span class="f-option-icon" aria-hidden="true"><Palette size={17} /></span>
          <div>
            <h3 id="opt-theme">Tema</h3>
            <p>Scegli il colore dello sfondo e del testo.</p>
          </div>
        </div>
        <div class="f-segmented f-segmented--3">
          {#each themes as option}
            <button
              type="button"
              class="f-seg-btn"
              class:is-active={$settings.theme === option.value}
              aria-pressed={$settings.theme === option.value}
              onclick={() => update({ theme: option.value })}
            >
              <span class="f-theme-swatch f-theme-swatch--{option.value}" aria-hidden="true"></span>
              <span class="f-seg-label">{option.label}</span>
              <span class="f-seg-hint">{option.hint}</span>
            </button>
          {/each}
        </div>
      </section>

      <section class="f-option" aria-labelledby="opt-font">
        <div class="f-option-head">
          <span class="f-option-icon" aria-hidden="true"><Type size={17} /></span>
          <div>
            <h3 id="opt-font">Carattere</h3>
            <p>Atkinson Hyperlegible è pensato per la massima leggibilità; OpenDyslexic aiuta con la dislessia.</p>
          </div>
        </div>
        <div class="f-segmented f-segmented--3">
          {#each fonts as option}
            <button
              type="button"
              class="f-seg-btn"
              class:is-active={$settings.font === option.value}
              aria-pressed={$settings.font === option.value}
              onclick={() => update({ font: option.value })}
            >
              <span class="f-font-sample f-font-sample--{option.value}" aria-hidden="true">Aa</span>
              <span class="f-seg-label">{option.label}</span>
              <span class="f-seg-hint">{option.hint}</span>
            </button>
          {/each}
        </div>
      </section>

      <section class="f-option" aria-labelledby="opt-size">
        <div class="f-option-head">
          <span class="f-option-icon" aria-hidden="true"><Type size={17} /></span>
          <div>
            <h3 id="opt-size">Dimensione del testo</h3>
            <p>Ingrandisci o rimpicciolisci il testo delle dispense.</p>
          </div>
        </div>
        <div class="f-segmented f-segmented--4">
          {#each sizes as option}
            <button
              type="button"
              class="f-seg-btn f-seg-btn--compact"
              class:is-active={$settings.size === option.value}
              aria-pressed={$settings.size === option.value}
              onclick={() => update({ size: option.value })}
            >
              <span class="f-size-sample f-size-sample--{option.value}" aria-hidden="true">A</span>
              <span class="f-seg-label">{option.label}</span>
            </button>
          {/each}
        </div>
      </section>

      <section class="f-option" aria-labelledby="opt-spacing">
        <div class="f-option-head">
          <span class="f-option-icon" aria-hidden="true"><AlignLeft size={17} /></span>
          <div>
            <h3 id="opt-spacing">Spaziatura delle righe</h3>
            <p>Più spazio tra le righe rende il testo meno affollato.</p>
          </div>
        </div>
        <div class="f-segmented f-segmented--3">
          {#each spacings as option}
            <button
              type="button"
              class="f-seg-btn f-seg-btn--compact"
              class:is-active={$settings.spacing === option.value}
              aria-pressed={$settings.spacing === option.value}
              onclick={() => update({ spacing: option.value })}
            >
              <span class="f-lines-sample f-lines-sample--{option.value}" aria-hidden="true">
                <span></span><span></span><span></span>
              </span>
              <span class="f-seg-label">{option.label}</span>
            </button>
          {/each}
        </div>
      </section>

      <section class="f-option" aria-labelledby="opt-align">
        <div class="f-option-head">
          <span class="f-option-icon" aria-hidden="true"><AlignJustify size={17} /></span>
          <div>
            <h3 id="opt-align">Allineamento del testo</h3>
            <p>Giustificato imita la pagina di un libro o di LaTeX; a bandiera evita spazi larghi tra le parole.</p>
          </div>
        </div>
        <div class="f-segmented f-segmented--2">
          {#each aligns as option}
            <button
              type="button"
              class="f-seg-btn"
              class:is-active={$settings.align === option.value}
              aria-pressed={$settings.align === option.value}
              onclick={() => update({ align: option.value })}
            >
              {#if option.value === 'left'}
                <AlignLeft size={18} aria-hidden="true" />
              {:else}
                <AlignJustify size={18} aria-hidden="true" />
              {/if}
              <span class="f-seg-label">{option.label}</span>
              <span class="f-seg-hint">{option.hint}</span>
            </button>
          {/each}
        </div>
      </section>
    </div>

    <div class="f-settings-foot">
      <button type="button" class="f-reset" onclick={reset}>
        <RotateCcw size={15} /> Ripristina predefinite
      </button>
      <span>Salvate su questo dispositivo</span>
    </div>
  </aside>
{/if}
