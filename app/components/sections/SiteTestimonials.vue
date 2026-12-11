<script setup lang="ts">
import { testimonials } from '~/content/testimonials'

const root = ref<HTMLElement | null>(null)
useReveal(root)
</script>

<template>
  <section ref="root" class="reviews" data-header-tone="light" aria-labelledby="reviews-title">
    <div class="container-site">
      <h2 id="reviews-title" data-reveal-lines class="reviews__title">Wat klanten zeggen</h2>
      <ul class="reviews__list">
        <li v-for="t in testimonials" :key="t.name" data-reveal class="review tile">
          <figure>
            <blockquote class="review__quote">
              <p>“{{ t.quote }}”</p>
            </blockquote>
            <figcaption class="review__by">
              <span class="review__name">{{ t.name }}, {{ t.place }}</span>
              <span class="review__job">{{ t.job }}</span>
              <span v-if="t.placeholder" class="review__placeholder">Voorbeeldtekst — echte reactie volgt</span>
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.reviews {
  background: var(--color-surface-page);
  padding-bottom: clamp(64px, 12vh, 128px);
}
.reviews__title {
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
  margin-bottom: clamp(32px, 5vh, 56px);
}
.reviews__list {
  display: grid;
  gap: 16px;
}
.review {
  display: flex;
  padding: 32px 28px;
  background: var(--color-surface-alt);
}
.review figure {
  display: flex;
  flex-direction: column;
  width: 100%;
}
.review__quote {
  font-size: var(--text-lead);
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: var(--color-text-body);
}
.review__by {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: auto;
  padding-top: 32px;
  font-size: var(--text-small);
}
.review__name {
  font-weight: 600;
  color: var(--color-text-body);
}
.review__job {
  color: var(--color-text-muted);
}
.review__placeholder {
  align-self: flex-start;
  margin-top: 12px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-page);
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}
@media (min-width: 1024px) {
  .reviews__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 20px;
  }
  .review {
    padding: 40px 36px;
  }
}
</style>
