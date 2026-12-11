<script setup lang="ts">
import { site } from '~/content/site'
import { legal } from '~/content/legal'
import type { LegalDoc } from '~/types/content'

const openDoc = ref<LegalDoc['id'] | null>(null)
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer on-dark" data-header-tone="dark">
    <div class="footer__grid container-site">
      <div class="footer__brand">
        <UiLogoMark variant="mark" class="footer__logo" />
        <p class="footer__tagline">{{ site.tagline }}</p>
      </div>

      <address class="footer__col">
        <h2 class="eyebrow footer__h">Contact</h2>
        <span>{{ site.address.street }}</span>
        <span>{{ site.address.postalCode }} {{ site.address.city }}</span>
        <a :href="site.phone.href" class="footer__link link-underline">{{ site.phone.display }}</a>
        <a :href="`mailto:${site.email}`" class="footer__link link-underline">{{ site.email }}</a>
        <a :href="site.instagram.url" target="_blank" rel="noopener" class="footer__link link-underline">
          Instagram {{ site.instagram.handle }}<span class="sr-only"> (opent in een nieuw tabblad)</span>
        </a>
      </address>

      <div class="footer__col">
        <h2 class="eyebrow footer__h">Bereikbaar</h2>
        <dl class="footer__hours">
          <template v-for="h in site.hours" :key="h.days">
            <dt>{{ h.days }}</dt>
            <dd>{{ h.time }}</dd>
          </template>
        </dl>
      </div>

      <div class="footer__col">
        <h2 class="eyebrow footer__h">Gegevens</h2>
        <span>KvK {{ site.kvk }}</span>
        <span>BTW {{ site.btw }}</span>
        <button type="button" class="footer__legal link-underline" @click="openDoc = 'privacy'">Privacyverklaring</button>
        <button type="button" class="footer__legal link-underline" @click="openDoc = 'voorwaarden'">Algemene voorwaarden</button>
      </div>
    </div>

    <p class="footer__copy container-site">© {{ year }} {{ site.name }} · {{ site.owner }}, {{ site.address.city }}</p>

    <UiDialog
      v-for="doc in legal"
      :id="`legal-${doc.id}`"
      :key="doc.id"
      :open="openDoc === doc.id"
      :title="doc.title"
      :subtitle="`Laatst bijgewerkt: ${doc.updated}`"
      @close="openDoc = null"
    >
      <section v-for="s in doc.sections" :key="s.heading" class="legal__section">
        <h3 class="legal__h">{{ s.heading }}</h3>
        <p v-for="(p, i) in s.body" :key="i" class="legal__p">{{ p }}</p>
      </section>
    </UiDialog>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  z-index: 2;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse-muted);
  padding-top: 72px;
}
.footer__grid {
  padding-top: 56px;
  border-top: 1px solid var(--color-border-hairline-inverse);
}
.footer__grid {
  display: grid;
  gap: 48px;
}
.footer__logo {
  width: 168px;
  margin-left: -24px;
  color: var(--color-text-inverse);
}
.footer__tagline {
  margin-top: 4px;
  font-weight: 600;
  font-size: var(--text-lead);
  letter-spacing: -0.01em;
  color: var(--color-text-inverse);
}
.footer__col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  font-style: normal;
  font-size: var(--text-small);
}
.footer__h {
  color: var(--color-accent-warm);
  margin-bottom: 10px;
}
.footer__link,
.footer__legal {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--color-text-inverse);
  text-align: left;
  cursor: pointer;
}
.footer__hours {
  display: grid;
  grid-template-columns: auto auto;
  gap: 6px 20px;
}
.footer__hours dd {
  color: var(--color-text-inverse);
}
.footer__copy {
  margin-top: 64px;
  padding-block: 24px calc(24px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--color-border-hairline-inverse);
  font-size: 0.8125rem;
  color: var(--color-text-inverse-muted);
}
.legal__section + .legal__section {
  margin-top: 28px;
}
.legal__h {
  font-size: var(--text-h3);
  line-height: 1.25;
  margin-bottom: 8px;
}
.legal__p {
  color: var(--color-text-muted);
  max-width: 65ch;
}
.legal__p + .legal__p {
  margin-top: 10px;
}
@media (min-width: 768px) {
  .footer__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1024px) {
  .footer__grid {
    grid-template-columns: 4fr 3fr 3fr 3fr;
  }
}
</style>
