<script setup lang="ts">
import { site } from '~/content/site'
import { duration, ease, stagger } from '~/constants/motion'

const root = ref<HTMLElement | null>(null)

// The portrait opens like a curtain lifting and drifts slightly inside its frame; the text follows
useGsapContext(root, ({ gsap, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap
      .timeline({ scrollTrigger: { trigger: root.value, start: 'top 72%', once: true } })
      .fromTo(
        '[data-portrait]',
        { clipPath: 'inset(100% 0% 0% 0% round 28px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: duration.long * 1.2, ease: ease.cinematic },
      )
      .from('[data-portrait-inner]', { scale: 1.12, duration: duration.long * 1.6, ease: ease.cinematic }, 0)
      .from(
        '[data-over-text] > *',
        { autoAlpha: 0, y: 24, duration: duration.long, ease: ease.cinematic, stagger: stagger.loose },
        0.15,
      )
  })
})
</script>

<template>
  <section id="over" ref="root" class="over section-y" data-header-tone="light" aria-labelledby="over-title">
    <div class="over__grid container-site">
      <div data-portrait class="over__portrait tile">
        <!-- PLACEHOLDER: replace with a real photograph of René (never generated). 4:5, at least 1200×1500. -->
        <div data-portrait-inner class="over__placeholder" role="img" aria-label="Plaats voor een foto van René van der Tuijn">
          <UiLogoMark variant="monogram" title="" class="over__placeholder-mark" />
          <span class="eyebrow">Foto René volgt</span>
        </div>
      </div>

      <!-- PLACEHOLDER COPY: biography details (where he trained, start year) are illustrative — confirm with René -->
      <div data-over-text class="over__text">
        <p class="eyebrow over__eyebrow">Over René</p>
        <h2 id="over-title" class="over__title">Wie de offerte maakt, schildert ook.</h2>
        <p>
          Ik ben René van der Tuijn, geboren en getogen in Katwijk. Het vak heb ik geleerd bij een oude
          schildersbaas in de Rijnsburgerweg, waar ik eerst twee jaar alleen mocht schuren en afplakken.
          Daar leerde ik dat goed schilderwerk vooral voorwerk is.
        </p>
        <p>
          Sinds 2006 werk ik voor mezelf. Bewust alleen: wie bij u de offerte maakt, staat er ook met de
          kwast. Geen ploeg die u nooit eerder zag, geen verrassingen op de rekening. Ik werk vooral in
          Katwijk en de dorpen eromheen, vaak voor mensen die me via de buren kennen.
        </p>
        <p>
          Mijn specialiteit is renovlies. Veel oudere huizen hier hebben scheurende plafonds en wanden
          die stucwerk niet waard zijn. Met renovlies worden ze weer strak, en dat blijft zo.
        </p>
        <ul class="over__facts">
          <li>VCA-gecertificeerd</li>
          <li>Verzekerd voor bedrijfsaansprakelijkheid</li>
          <li>KvK {{ site.kvk }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.over {
  background: var(--color-surface-page);
}
.over__grid {
  display: grid;
  gap: 48px;
}
.over__portrait {
  aspect-ratio: 4 / 5;
  max-width: 520px;
  background: var(--color-surface-deep);
}
.over__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  height: 100%;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse-muted);
}
.over__placeholder-mark {
  width: 120px;
  color: var(--color-text-inverse);
}
.over__text {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.over__text > p:not(.eyebrow) {
  max-width: 56ch;
  color: var(--color-text-muted);
}
.over__text > p:first-of-type:not(.eyebrow),
.over__title + p {
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  color: var(--color-text-body);
}
.over__eyebrow {
  color: var(--color-text-muted);
  margin-bottom: -6px;
}
.over__title {
  max-width: 14ch;
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
  margin-bottom: 12px;
}
.over__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.over__facts li {
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
  font-size: var(--text-small);
  color: var(--color-text-muted);
}
@media (min-width: 1024px) {
  .over__grid {
    grid-template-columns: 5fr 6fr;
    gap: 96px;
    align-items: center;
  }
}
</style>
