<script setup lang="ts">
import { navItems } from '~/content/nav'
import { site } from '~/content/site'
import type { SectionId } from '~/types/content'

const trackedSections: SectionId[] = ['diensten', 'werk', 'werkwijze', 'over', 'werkgebied', 'vragen', 'offerte']

const props = defineProps<{
  /** The bar gets its translucent material once the hero's stroke starts (or the page has scrolled) */
  compact: boolean
}>()

const { active, watchSections } = useActiveSection()
const { tone } = useHeaderState()
const { scrollTo, stop, start } = useLenis()
const menuOpen = ref(false)
const header = ref<HTMLElement | null>(null)
const progress = ref<HTMLElement | null>(null)
const drawer = ref<HTMLElement | null>(null)
const menuButton = ref<HTMLButtonElement | null>(null)

function go(event: MouseEvent, id: string) {
  event.preventDefault()
  closeMenu(false)
  // let the drawer release Lenis before scrolling
  requestAnimationFrame(() => scrollTo(`#${id}`))
}

function openMenu() {
  menuOpen.value = true
  stop()
  nextTick(() => drawer.value?.querySelector<HTMLElement>('a, button')?.focus())
}

function closeMenu(returnFocus = true) {
  if (!menuOpen.value) return
  menuOpen.value = false
  start()
  if (returnFocus) menuButton.value?.focus()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMenu()
}

let unwatch: () => void = () => {}

/** The bar takes the tone of whatever surface sits directly under it */
function readTone() {
  const h = header.value?.offsetHeight ?? 52
  const under = document
    .elementsFromPoint(window.innerWidth / 2, h / 2)
    .find((el) => el.closest('[data-header-tone]'))
    ?.closest<HTMLElement>('[data-header-tone]')
  const next = under?.dataset.headerTone
  if ((next === 'dark' || next === 'light') && next !== tone.value) tone.value = next
}

onMounted(() => {
  let queued = false
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      readTone()
    })
  }
  readTone()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  // sections can change their own tone mid-pin (the hero ends on platinum)
  const observer = new MutationObserver(onScroll)
  document.querySelectorAll('[data-header-tone]').forEach((el) => {
    observer.observe(el, { attributes: true, attributeFilter: ['data-header-tone'] })
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    observer.disconnect()
  })
})

useGsapContext(header, ({ gsap, ScrollTrigger }) => {
  unwatch = watchSections(trackedSections)
  // Scroll progress strip in accent-warm (transform only)
  if (progress.value) {
    gsap.set(progress.value, { scaleX: 0, transformOrigin: 'left center' })
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => gsap.set(progress.value, { scaleX: self.progress }),
    })
  }
})

onBeforeUnmount(() => unwatch())
defineExpose({ el: header })
</script>

<template>
  <!-- biome-ignore lint/a11y/noStaticElementInteractions: only catches Escape bubbling up from the focusable menu items -->
  <header
    ref="header"
    class="header"
    :class="{ 'is-compact': props.compact, 'is-menu-open': menuOpen, 'on-dark': tone === 'dark' }"
    :data-tone="tone"
    @keydown="onKeydown"
  >
    <a href="#main" class="skip sr-only-focusable">Naar de inhoud</a>

    <div class="header__bar container-site">
      <a href="#top" class="header__logo" aria-label="RT Schilderwerken, naar boven" @click="go($event, 'top')">
        <span class="header__logo-slot" data-header-logo-slot>
          <UiLogoMark variant="monogram" title="" />
        </span>
      </a>

      <nav class="header__nav" aria-label="Hoofdmenu">
        <ul>
          <li v-for="item in navItems" :key="item.id">
            <a
              :href="`#${item.id}`"
              class="header__link"
              :aria-current="active === item.id ? 'true' : undefined"
              @click="go($event, item.id)"
            >{{ item.label }}</a>
          </li>
        </ul>
      </nav>

      <div class="header__actions">
        <a :href="site.phone.href" class="header__phone">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1" /></svg>
          <span class="header__phone-label">{{ site.phone.display }}</span>
        </a>
        <UiButton href="#offerte" :tone="tone" class="header__cta">Offerte aanvragen</UiButton>
        <button
          ref="menuButton"
          type="button"
          class="header__menu-btn"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          @click="menuOpen ? closeMenu() : openMenu()"
        >
          <span class="sr-only">{{ menuOpen ? 'Menu sluiten' : 'Menu openen' }}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path :d="menuOpen ? 'M6 6l12 12' : 'M4 8h16'" />
            <path :d="menuOpen ? 'M18 6L6 18' : 'M4 16h16'" />
          </svg>
        </button>
      </div>
    </div>

    <span ref="progress" class="header__progress" aria-hidden="true" />

    <!-- Mobile drawer -->
    <div
      id="mobile-menu"
      ref="drawer"
      class="drawer"
      :class="{ 'is-open': menuOpen }"
      :inert="!menuOpen"
      :aria-hidden="!menuOpen"
    >
      <div class="drawer__inner container-site">
        <a :href="site.phone.href" class="drawer__phone">
          <span class="eyebrow drawer__eyebrow">Bel direct</span>
          {{ site.phone.display }}
        </a>
        <ul class="drawer__list">
          <li v-for="(item, i) in navItems" :key="item.id" :style="{ '--i': i }">
            <a :href="`#${item.id}`" class="drawer__link" @click="go($event, item.id)">{{ item.label }}</a>
          </li>
        </ul>
        <UiButton href="#offerte" :tone="tone" block @click="closeMenu(false)">Vraag een vrijblijvende offerte aan</UiButton>
        <a :href="site.instagram.url" target="_blank" rel="noopener" class="drawer__insta link-underline">
          Instagram {{ site.instagram.handle }}
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  --h-fg: var(--color-text-inverse);
  --h-muted: var(--color-text-inverse-muted);
  --h-bg: var(--color-surface-deep);
  --h-line: var(--color-border-hairline-inverse);
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  height: var(--header-h);
  color: var(--h-fg);
  transition: color 0.4s ease;
}
.header[data-tone='light'] {
  --h-fg: var(--color-text-body);
  --h-muted: var(--color-text-muted);
  --h-bg: var(--color-surface-page);
  --h-line: var(--color-border-hairline);
}
/* The material: translucent surface + blur, on its own layer so it can fade in */
.header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: color-mix(in srgb, var(--h-bg) 72%, transparent);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid color-mix(in srgb, var(--h-line) 60%, transparent);
  opacity: 0;
  transition:
    opacity 0.5s ease,
    background-color 0.4s ease,
    border-color 0.4s ease;
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .header::before {
    background: var(--h-bg);
  }
}
.header.is-compact::before,
.header.is-menu-open::before {
  opacity: 1;
}
.header.is-menu-open::before {
  background: var(--h-bg);
}
.skip {
  position: absolute;
  left: 16px;
  top: 6px;
  z-index: 2;
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-alt);
  color: var(--color-text-body);
}
.header__bar {
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}
.header__logo {
  display: flex;
  align-items: center;
  min-height: 44px;
  color: var(--h-fg);
}
.header__logo-slot {
  display: block;
  width: 46px;
}
.header__nav {
  display: none;
}
.header__nav ul {
  display: flex;
  gap: 36px;
}
.header__link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--h-muted);
  transition: color 0.3s ease;
}
.header__link:hover,
.header__link[aria-current='true'] {
  color: var(--h-fg);
}
.header__actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.header__phone {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  min-width: 44px;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--h-fg);
}
.header__phone svg,
.header__menu-btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.header__phone-label {
  display: none;
}
.header .header__cta {
  display: none;
  min-height: 34px;
  padding: 0 16px;
  font-size: 0.875rem;
}
.header__menu-btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-right: -10px;
  color: var(--h-fg);
  cursor: pointer;
}
.header__menu-btn path {
  transition: d 0.4s var(--ease-out-expo);
}
.header__progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--color-accent);
  opacity: 0;
  transition: opacity 0.6s ease;
}
.is-compact .header__progress {
  opacity: 1;
}

@media (min-width: 640px) {
  .header__phone-label {
    display: inline;
  }
}
@media (min-width: 1024px) {
  .header__nav {
    display: block;
  }
  .header__menu-btn {
    display: none;
  }
  .header .header__cta {
    display: inline-flex;
  }
  .header__actions {
    gap: 20px;
  }
}

/* Mobile menu: a full-screen sheet in the current tone */
.drawer {
  position: fixed;
  inset: var(--header-h) 0 0;
  background: var(--h-bg);
  color: var(--h-fg);
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.4s ease,
    visibility 0s 0.4s;
  overflow-y: auto;
}
.drawer.is-open {
  opacity: 1;
  visibility: visible;
  transition:
    opacity 0.4s ease,
    visibility 0s;
}
.drawer__inner {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-block: 32px 48px;
}
.drawer__list li,
.drawer__phone,
.drawer__inner > :deep(.btn),
.drawer__insta {
  opacity: 0;
  transform: translateY(16px);
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.is-open .drawer__list li,
.is-open .drawer__phone,
.is-open .drawer__inner > :deep(.btn),
.is-open .drawer__insta {
  opacity: 1;
  transform: none;
  transition:
    opacity 0.6s ease calc(0.08s + var(--i, 0) * 0.05s),
    transform 0.8s var(--ease-out-expo) calc(0.08s + var(--i, 0) * 0.05s);
}
.drawer__inner > :deep(.btn) {
  --i: 6;
}
.drawer__insta {
  --i: 7;
}
.drawer__phone {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: var(--text-h3);
  font-weight: 600;
  letter-spacing: -0.015em;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}
.drawer__eyebrow {
  color: var(--h-muted);
}
.drawer__link {
  display: flex;
  align-items: center;
  min-height: 60px;
  font-size: var(--text-h2);
  font-weight: 600;
  letter-spacing: -0.025em;
  line-height: 1.1;
}
.drawer__insta {
  align-self: flex-start;
  color: var(--h-muted);
}
@media (min-width: 1024px) {
  .drawer {
    display: none;
  }
}
</style>
