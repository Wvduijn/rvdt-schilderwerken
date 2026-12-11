<script setup lang="ts">
import { faq } from '~/content/faq'

const root = ref<HTMLElement | null>(null)
useReveal(root)
</script>

<template>
  <section id="vragen" ref="root" class="faq section-y" data-header-tone="light" aria-labelledby="faq-title">
    <div class="faq__grid container-site">
      <header>
        <p data-reveal class="eyebrow faq__eyebrow">Veelgestelde vragen</p>
        <h2 id="faq-title" data-reveal-lines class="faq__title">Eerlijke antwoorden, vooraf</h2>
      </header>
      <UiAccordion data-reveal :items="faq" />
    </div>
  </section>
</template>

<style scoped>
.faq {
  background: var(--color-surface-page);
}
.faq__grid {
  display: grid;
  gap: 40px;
  /* Room for the offerte block laid over it: its -10vh overlap plus the 48px drift */
  margin-bottom: calc(10vh + 48px);
}
.faq__eyebrow {
  color: var(--color-text-muted);
  margin-bottom: 12px;
}
.faq__title {
  max-width: 12ch;
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
}
@media (min-width: 1024px) {
  .faq__grid {
    grid-template-columns: 4fr 7fr;
    gap: 96px;
  }
  .faq__grid header {
    position: sticky;
    top: calc(var(--header-h) + 48px);
    align-self: start;
  }
}
</style>
