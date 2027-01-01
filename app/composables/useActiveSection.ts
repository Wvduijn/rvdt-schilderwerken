import type { SectionId } from '~/types/content'

const active = ref<SectionId | null>(null)

/** Tracks which anchored section is in view, mirrors it into the URL hash without adding history. */
export function useActiveSection() {
  function watchSections(ids: SectionId[]) {
    if (!import.meta.client) return () => {}
    const nuxt = useNuxtApp()
    const ScrollTrigger = nuxt.$ScrollTrigger as typeof import('gsap/ScrollTrigger').ScrollTrigger
    const triggers = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
      .map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          // measured after the pins created by later components, so pin spacing is included
          refreshPriority: -1,
          onToggle: (self) => {
            if (self.isActive) setActive(el.id as SectionId)
            else if (active.value === el.id && self.direction < 0 && el.id === ids[0]) setActive(null)
          },
        }),
      )
    // Re-order and re-measure once every component has mounted its pins
    requestAnimationFrame(() => {
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    })
    return () => {
      for (const t of triggers) t.kill()
    }
  }

  function setActive(id: SectionId | null) {
    if (active.value === id) return
    active.value = id
    const url = id ? `#${id}` : window.location.pathname + window.location.search
    history.replaceState(history.state, '', url)
  }

  return { active: readonly(active), watchSections }
}
