<script setup lang="ts">
import { site } from '~/content/site'
import { duration, ease, scrub } from '~/constants/motion'

interface Proof {
  id: string
  /** Numeric proofs count up once */
  value?: number
  suffix?: string
  text: string
}

const proofs: Proof[] = [
  { id: 'jaren', value: site.stats.years, suffix: '+', text: 'jaar ervaring' },
  { id: 'projecten', value: site.stats.projects, suffix: '+', text: 'klussen opgeleverd' },
  { id: 'prijs', text: 'Vaste prijs vooraf' },
  { id: 'offerte', text: 'Gratis offerte binnen 5 werkdagen' },
]

const root = ref<HTMLElement | null>(null)
const statement = ref<HTMLElement | null>(null)

useGsapContext(root, ({ gsap, SplitText, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Motion moment 3 — the statement lights up word by word as it is read
    if (statement.value) {
      SplitText.create(statement.value, {
        type: 'words',
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: { trigger: statement.value, start: 'top 82%', end: 'bottom 45%', scrub },
            },
          )
        },
      })
    }

    gsap.utils.toArray<HTMLElement>('[data-count]', root.value).forEach((el) => {
      const target = Number(el.dataset.count)
      const state = { n: 0 }
      el.textContent = '0'
      gsap.to(state, {
        n: target,
        duration: duration.long * 1.5,
        ease: ease.cinematic,
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => (el.textContent = String(Math.round(state.n))),
      })
    })

    gsap.from(gsap.utils.toArray<HTMLElement>('[data-proof]', root.value), {
      autoAlpha: 0,
      y: 24,
      duration: duration.long,
      ease: ease.cinematic,
      stagger: 0.08,
      scrollTrigger: { trigger: '[data-proofs]', start: 'top 88%', once: true },
    })
  })
})
</script>

<template>
  <section ref="root" class="trust" data-header-tone="light" aria-label="Waarom RT Schilderwerken">
    <div class="container-site">
      <p ref="statement" class="trust__statement">
        Wie de offerte maakt, schildert ook. Vaste prijs vooraf. En goed voorwerk, want daar zit het verschil.
      </p>

      <ul data-proofs class="trust__list">
        <li v-for="p in proofs" :key="p.id" data-proof class="trust__item">
          <template v-if="p.value !== undefined">
            <span class="trust__number">
              <span :data-count="p.value">{{ p.value }}</span>{{ p.suffix }}
            </span>
            <span class="trust__text">{{ p.text }}</span>
          </template>
          <span v-else class="trust__text trust__text--solo">{{ p.text }}</span>
        </li>
      </ul>
      <p class="trust__area">Werkzaam in Katwijk en omstreken</p>
    </div>
  </section>
</template>

<style scoped>
.trust {
  background: var(--color-surface-page);
  padding-block: clamp(72px, 14vh, 160px) clamp(56px, 8vh, 96px);
}
.trust__statement {
  max-width: 20ch;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-h1);
  line-height: 1.08;
  letter-spacing: var(--text-h1--letter-spacing);
  color: var(--color-text-body);
  hyphens: manual;
}
.trust__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 24px;
  margin-top: clamp(56px, 10vh, 120px);
  padding-top: 32px;
  border-top: 1px solid var(--color-border-hairline);
}
.trust__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.trust__number {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-numeral);
  line-height: var(--text-numeral--line-height);
  letter-spacing: var(--text-numeral--letter-spacing);
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--color-text-body);
}
.trust__text {
  font-size: var(--text-small);
  color: var(--color-text-muted);
}
.trust__text--solo {
  max-width: 12ch;
  font-size: var(--text-h3);
  font-weight: 600;
  line-height: var(--text-h3--line-height);
  letter-spacing: var(--text-h3--letter-spacing);
  color: var(--color-text-body);
}
.trust__area {
  margin-top: 32px;
  font-size: var(--text-small);
  color: var(--color-text-muted);
}
@media (min-width: 768px) {
  .trust__list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: end;
  }
}
</style>
