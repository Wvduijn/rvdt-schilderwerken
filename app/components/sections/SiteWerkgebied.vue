<script setup lang="ts">
import { plaatsen } from '~/content/werkgebied'
import { site } from '~/content/site'
import { duration, ease, stagger } from '~/constants/motion'

const root = ref<HTMLElement | null>(null)
useReveal(root)
const sorted = computed(() => [...plaatsen].sort((a, b) => (a.home ? -1 : b.home ? 1 : 0)))

useGsapContext(root, ({ gsap, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const dots = gsap.utils.toArray<SVGCircleElement>('[data-dot]', root.value)
    const labels = gsap.utils.toArray<SVGTextElement>('[data-dot-label]', root.value)
    const unlit = getComputedStyle(root.value!).getPropertyValue('--color-border-hairline-inverse').trim()
    gsap
      .timeline({ scrollTrigger: { trigger: root.value?.querySelector('[data-map]'), start: 'top 70%', once: true } })
      .from('[data-coast]', { drawSVG: '0%', duration: duration.long * 1.4, ease: ease.move })
      .from(dots, { scale: 0, transformOrigin: 'center', duration: duration.short, ease: ease.reveal, stagger: stagger.loose }, 0.4)
      .from(dots, { fill: unlit, duration: duration.base, stagger: stagger.loose }, 0.5)
      .from(labels, { autoAlpha: 0, duration: duration.short, stagger: stagger.loose }, 0.6)
  })
})
</script>

<template>
  <section id="werkgebied" ref="root" class="gebied section-y on-dark" data-header-tone="dark" aria-labelledby="gebied-title">
    <UiPaintEdge side="top" :seed="5" />
    <UiPaintEdge side="bottom" :seed="9" />
    <div class="gebied__grid container-site">
      <div class="gebied__text">
        <p data-reveal class="eyebrow gebied__eyebrow">Werkgebied</p>
        <h2 id="gebied-title" data-reveal-lines class="gebied__title">Gevestigd in Katwijk aan Zee</h2>
        <p data-reveal class="gebied__lead">
          Ik werk in Katwijk en de Duin- en Bollenstreek. Korte afstanden, dus ik ben er op tijd en kan
          langskomen voor een offerte zonder dat het u iets kost.
        </p>
        <a :href="site.mapUrl" target="_blank" rel="noopener" class="gebied__map-link link-underline">
          Bekijk de locatie in uw kaarten-app<span class="sr-only"> (opent in een nieuw tabblad)</span>
        </a>

        <ul data-reveal class="gebied__list" aria-label="Plaatsen in het werkgebied">
          <li v-for="p in sorted" :key="p.name" :class="{ 'is-home': p.home }">{{ p.name }}</li>
        </ul>
        <p class="gebied__outside">
          Woont u net buiten dit gebied? Vraag het gerust. Vaak kan het toch.
        </p>
      </div>

      <div data-map class="gebied__map" aria-hidden="true">
        <svg viewBox="0 0 400 500" aria-hidden="true">
          <!-- Noordzee -->
          <path class="gebied__sea" d="M0 0H158C138 80 118 160 102 230C90 290 78 360 46 500H0Z" />
          <path data-coast class="gebied__coast" d="M158 0C138 80 118 160 102 230C90 290 78 360 46 500" />
          <text class="gebied__sea-label" x="28" y="200" transform="rotate(-76 28 200)">Noordzee</text>
          <g v-for="p in plaatsen" :key="p.name">
            <circle data-dot class="gebied__dot" :class="{ 'is-home': p.home }" :cx="p.x" :cy="p.y" :r="p.home ? 7 : 4.5" />
            <circle v-if="p.home" class="gebied__home-ring" :cx="p.x" :cy="p.y" r="14" />
            <text data-dot-label class="gebied__label" :class="{ 'is-home': p.home }" :x="p.x + (p.home ? 20 : 10)" :y="p.y + 4">
              {{ p.name }}
            </text>
          </g>
        </svg>
      </div>
    </div>
  </section>
</template>

<style scoped>
.gebied {
  position: relative;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
}
.gebied__grid {
  display: grid;
  gap: 48px;
}
.gebied__eyebrow {
  color: var(--color-accent-warm);
  margin-bottom: 12px;
}
.gebied__title {
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
}
.gebied__lead {
  margin-top: 20px;
  max-width: 44ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  color: var(--color-text-inverse-muted);
}
.gebied__map-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  margin-top: 12px;
  font-weight: 500;
  color: var(--color-accent-inverse);
}
.gebied__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 24px;
  margin-top: 32px;
  border-top: 1px solid var(--color-border-hairline-inverse);
}
.gebied__list li {
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border-hairline-inverse);
  font-size: var(--text-small);
  color: var(--color-text-inverse-muted);
}
.gebied__list li.is-home {
  color: var(--color-text-inverse);
  font-weight: 600;
}
.gebied__outside {
  margin-top: 24px;
  font-size: var(--text-small);
  color: var(--color-text-inverse-muted);
}
.gebied__map svg {
  display: block;
  width: 100%;
  max-width: 520px;
  margin-inline: auto;
  overflow: visible;
}
.gebied__sea {
  fill: var(--color-surface-dark);
}
.gebied__coast {
  fill: none;
  stroke: var(--color-accent-warm);
  stroke-width: 1.5;
}
.gebied__sea-label {
  fill: var(--color-text-inverse-muted);
  font-size: 11px;
  letter-spacing: 0.2em;
}
.gebied__dot {
  fill: var(--color-accent-inverse);
}
.gebied__home-ring {
  fill: none;
  stroke: var(--color-accent-inverse);
  stroke-width: 1;
}
.gebied__label {
  fill: var(--color-text-inverse-muted);
  font-family: var(--font-body);
  font-size: 12px;
}
.gebied__label.is-home {
  fill: var(--color-text-inverse);
  font-size: 14px;
  font-weight: 600;
}
@media (min-width: 1024px) {
  .gebied__grid {
    grid-template-columns: 1fr 1fr;
    gap: 96px;
    align-items: center;
  }
  .gebied__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
