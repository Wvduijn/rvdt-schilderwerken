<script setup lang="ts">
import type { DienstId } from '~/types/content'

useSiteSeo()

const { compact } = useHeaderState()
const { selectDienst } = useOfferteForm()
const hero = ref<{ playIntro: () => void } | null>(null)

function onOpeningRevealed() {
  hero.value?.playIntro()
}

function onSelectDienst(id: DienstId) {
  selectDienst(id)
}
</script>

<template>
  <div>
    <SectionsOpeningSequence @revealed="onOpeningRevealed" />
    <SectionsSiteHeader :compact="compact" />

    <main id="main">
      <SectionsSiteHero ref="hero" />
      <!-- <SectionsTrustBar /> -->
      <SectionsSiteDiensten @select="onSelectDienst" />
      <SectionsSiteWerk />
      <SectionsSiteWerkwijze />
      <SectionsSiteStrakkeLijn />
      <SectionsSiteOver />
      <SectionsSiteTestimonials />
      <SectionsSiteWerkgebied />
      <SectionsSiteFaq />
      <SectionsSiteOfferte />
    </main>

    <SectionsSiteFooter />
    <SectionsMobileCallBar />
  </div>
</template>
