<script setup lang="ts">
import { diensten } from '~/content/diensten'
import type { DienstId } from '~/types/content'
import { duration, ease, stagger } from '~/constants/motion'

const emit = defineEmits<{ select: [id: DienstId] }>()
const root = ref<HTMLElement | null>(null)
const { scrollTo } = useLenis()
useReveal(root)

function request(id: DienstId, e: MouseEvent) {
  e.preventDefault()
  emit('select', id)
  scrollTo('#offerte')
}

// Motion moment 4 — the tiles settle into the grid: a slight scale and rise, staggered diagonally
useGsapContext(root, ({ gsap, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const cards = gsap.utils.toArray<HTMLElement>('[data-card]', root.value)
    cards.forEach((card, i) => {
      const delay = (i === 0 ? 0 : ((i - 1) % 3) + 1) * stagger.loose
      gsap.from(card, {
        autoAlpha: 0,
        scale: 0.96,
        y: 32,
        duration: duration.long,
        ease: ease.cinematic,
        delay,
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
        clearProps: 'transform',
      })
    })
    // The lead tile's image drifts slowly inside its frame while it crosses the screen
    const leadImg = root.value?.querySelector('[data-lead-img]')
    if (leadImg) {
      gsap.fromTo(
        leadImg,
        { yPercent: -6 },
        { yPercent: 6, ease: 'none', scrollTrigger: { trigger: leadImg.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
    }
  })
})
</script>

<template>
  <section id="diensten" ref="root" class="diensten section-y" data-header-tone="light" aria-labelledby="diensten-title">
    <div class="container-site">
      <header class="diensten__head">
        <p data-reveal class="eyebrow diensten__eyebrow">Diensten</p>
        <h2 id="diensten-title" data-reveal-lines class="diensten__title">Wat ik voor u schilder</h2>
        <p data-reveal class="diensten__intro measure">
          Binnen en buiten, van kozijn tot plafond. Elke klus begint met goed voorwerk. Daar zit het verschil.
        </p>
      </header>

      <ul class="diensten__grid">
        <li
          v-for="d in diensten"
          :key="d.id"
          data-card
          class="card tile"
          :class="{ 'card--lead on-dark': d.lead }"
          :style="d.lead ? undefined : { backgroundColor: `var(--color-${d.swatch})` }"
        >
          <div v-if="d.image" class="card__media">
            <NuxtImg
              data-lead-img
              :src="d.image.src"
              :alt="d.image.alt"
              :width="d.image.width"
              :height="d.image.height"
              sizes="100vw lg:66vw"
              loading="lazy"
              class="card__img"
            />
          </div>
          <div class="card__content">
            <p v-if="d.lead" class="eyebrow card__eyebrow">Specialiteit</p>
            <h3 class="card__title">{{ d.title }}</h3>
            <p class="card__text">{{ d.description }}</p>
            <p v-if="d.solves" class="card__solves">{{ d.solves }}</p>
            <a :href="'#offerte'" class="card__link" @click="request(d.id, $event)">
              <span>Offerte voor dit werk<span class="sr-only">: {{ d.title.toLowerCase() }}</span></span>
              <span class="card__arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </a>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.diensten {
  background: var(--color-surface-page);
}
.diensten__head {
  margin-bottom: clamp(40px, 6vh, 72px);
}
.diensten__eyebrow {
  color: var(--color-text-muted);
  margin-bottom: 12px;
}
.diensten__title {
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
}
.diensten__intro {
  margin-top: 20px;
  max-width: 44ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  letter-spacing: var(--text-lead--letter-spacing);
  color: var(--color-text-muted);
}
.diensten__grid {
  display: grid;
  gap: 16px;
}
.card {
  position: relative;
  isolation: isolate;
  display: flex;
  min-height: 280px;
  transition: transform 0.6s var(--ease-out-expo);
}
.card__content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 28px 24px 24px;
  width: 100%;
}
.card__title {
  font-size: var(--text-h3);
  line-height: var(--text-h3--line-height);
  letter-spacing: var(--text-h3--letter-spacing);
  color: var(--color-text-body);
}
.card__text {
  color: var(--color-text-muted);
  max-width: 40ch;
}
.card__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: auto;
  padding-top: 20px;
  min-height: 44px;
  font-weight: 500;
  color: var(--color-text-body);
}
/* the whole tile is the hit area */
.card__link::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}
.card__arrow {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-text-body);
  color: var(--color-surface-alt);
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.6s var(--ease-out-expo);
}
.card__arrow svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Lead tile: the renovlies macro fills a black tile, copy on top */
.card--lead {
  min-height: 520px;
  align-items: flex-end;
  background: var(--color-surface-deep);
}
.card__media {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
}
.card__media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    color-mix(in srgb, var(--color-surface-deep) 94%, transparent) 0%,
    color-mix(in srgb, var(--color-surface-deep) 78%, transparent) 50%,
    color-mix(in srgb, var(--color-surface-deep) 20%, transparent) 100%
  );
}
.card__img {
  width: 100%;
  height: 112%;
  margin-top: -6%;
  object-fit: cover;
  transition: scale 1.2s var(--ease-out-expo);
}
.card--lead .card__eyebrow {
  color: var(--color-accent-warm);
}
.card--lead .card__title {
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
  color: var(--color-text-inverse);
}
.card--lead .card__text {
  color: var(--color-text-inverse);
  max-width: 46ch;
}
.card--lead .card__solves {
  color: var(--color-text-inverse-muted);
  max-width: 46ch;
}
.card--lead .card__link {
  color: var(--color-text-inverse);
}
.card--lead .card__arrow {
  background: var(--color-accent);
  color: var(--color-text-body);
}

@media (hover: hover) and (pointer: fine) {
  .card:hover .card__arrow {
    background: var(--color-accent);
    color: var(--color-text-body);
    transform: translateX(4px);
  }
  .card--lead:hover .card__arrow {
    background: var(--color-accent-hover);
  }
  .card--lead:hover .card__img {
    scale: 1.04;
  }
}
.card:has(.card__link:focus-visible) {
  outline: 2px solid var(--color-text-body);
  outline-offset: 3px;
}
.card__link:focus-visible {
  outline: none;
}

@media (min-width: 768px) {
  .diensten__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
  .card--lead {
    grid-column: span 2;
  }
  .card__content {
    padding: 36px 32px 28px;
  }
  .card--lead .card__content {
    padding: 48px 40px 36px;
  }
}
@media (min-width: 1024px) {
  .diensten__grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  /* lead with two tiles stacked beside it, the last two share the row below */
  .card {
    grid-column: span 2;
    min-height: 320px;
  }
  .card--lead {
    grid-column: span 4;
    grid-row: span 2;
  }
  .card:nth-child(n + 4) {
    grid-column: span 3;
  }
}
</style>
