<script lang="ts">
  import {
    ArrowRight,
    BookOpen,
    Clock,
    Layers,
    Palette,
    SlidersHorizontal,
    Sparkles,
  } from 'lucide-svelte';
  import {
    content,
    modulesByTrack,
    TRACK_HUES,
    TRACK_LABELS,
  } from '../lib/content';
  import { handleLinkClick } from '../lib/router';

  const groups = modulesByTrack();
  const totalModules = content.modules.length;
  const totalSections = content.modules.reduce((sum, module) => sum + module.stats.sections, 0);
  const totalDetails = content.modules.reduce((sum, module) => sum + module.stats.details, 0);
</script>

<main id="contenuto" class="f-home">
  <section class="f-hero">
    <p class="f-eyebrow"><span aria-hidden="true"></span> Lettura facilitata · Edizione Focus 2.0</p>
    <h1>Studiare bene,<br />senza <span class="f-hl">distrazioni</span>.</h1>
    <p class="f-hero-sub">{content.site.description}</p>
    <div class="f-hero-actions">
      <a href="#moduli" class="f-btn-primary">
        <BookOpen size={18} /> Scegli un modulo
      </a>
      <span class="f-hero-hint">
        <SlidersHorizontal size={16} />
        Puoi regolare testo, allineamento, font e tema con <strong>Aa</strong>.
      </span>
    </div>

    <div class="f-features" aria-label="Come sono fatte queste dispense">
      <div class="f-feature">
        <span class="f-feature-icon f-feature-icon--teal" aria-hidden="true"><BookOpen size={20} /></span>
        <strong>Una sezione alla volta</strong>
        <p>Meno cose sullo schermo, più concentrazione. Ogni sezione ha il suo numero e il suo colore.</p>
      </div>
      <div class="f-feature">
        <span class="f-feature-icon f-feature-icon--amber" aria-hidden="true"><SlidersHorizontal size={20} /></span>
        <strong>Testo su misura</strong>
        <p>Dimensione, spaziatura, tema chiaro, seppia o scuro e font OpenDyslexic per la dislessia.</p>
      </div>
      <div class="f-feature">
        <span class="f-feature-icon f-feature-icon--violet" aria-hidden="true"><Palette size={20} /></span>
        <strong>Parti ben separate</strong>
        <p>Ogni concetto vive in una scheda chiara. Gli approfondimenti si aprono solo quando servono.</p>
      </div>
    </div>
  </section>

  <section id="moduli" class="f-modules" aria-label="Elenco dei moduli">
    <div class="f-modules-head">
      <h2>I moduli disponibili</h2>
      <p>
        {totalModules} moduli · {totalSections} sezioni · {totalDetails} approfondimenti
      </p>
    </div>

    {#each groups as { track, modules }}
      <section class="f-track" style={`--hue:${TRACK_HUES[track.slug] ?? 205}`} aria-labelledby={`track-${track.slug}`}>
        <div class="f-track-head">
          <h3 id={`track-${track.slug}`}>{track.label}</h3>
          <span class="f-track-count">{modules.length} {modules.length === 1 ? 'modulo' : 'moduli'}</span>
        </div>

        <div class="f-module-grid">
          {#each modules as module}
            <a
              href={`/${module.id}/`}
              class="f-module-card"
              onclick={(event) => handleLinkClick(event, `/${module.id}/`)}
            >
              <div class="f-card-top">
                <span class="f-card-num">
                  {module.hasSections ? String(module.order).padStart(2, '0') : '···'}
                </span>
                <span class="f-card-state">
                  {module.hasSections ? 'Modulo' : 'In preparazione'}
                </span>
                <span class="f-card-arrow" aria-hidden="true"><ArrowRight size={18} /></span>
              </div>
              <h4>{module.title}</h4>
              <p>{module.summary}</p>
              <div class="f-card-meta">
                {#if module.hasSections}
                  <span><Layers size={14} /> {module.stats.sections} sezioni</span>
                  <span><Sparkles size={14} /> {module.stats.details} approfondimenti</span>
                  <span><Clock size={14} /> {module.stats.readTime} min</span>
                {:else}
                  <span>Pubblicazione in arrivo</span>
                {/if}
              </div>
            </a>
          {/each}
        </div>
      </section>
    {/each}
  </section>
</main>
