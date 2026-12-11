import { duration, ease, stagger } from '~/constants/motion'

/**
 * The shared reveals, both once per element and both left in their end state under reduced motion:
 * - [data-reveal]        fades in and rises 24px, batched per scroll position so neighbours stagger
 * - [data-reveal-lines]  a heading whose lines rise out of a mask, one after the other
 */
export function useReveal(root: Ref<HTMLElement | null>) {
  useGsapContext(root, ({ gsap, ScrollTrigger, SplitText, mm }) => {
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]', root.value)
      if (targets.length) {
        gsap.set(targets, { autoAlpha: 0, y: 24 })
        ScrollTrigger.batch(targets, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: duration.long,
              ease: ease.cinematic,
              stagger: stagger.loose,
              overwrite: true,
            }),
        })
      }

      gsap.utils.toArray<HTMLElement>('[data-reveal-lines]', root.value).forEach((heading) => {
        SplitText.create(heading, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'reveal-line',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: duration.long,
              ease: ease.cinematic,
              stagger: stagger.loose,
              scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
            }),
        })
      })
    })
  })
}
