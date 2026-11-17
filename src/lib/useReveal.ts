import { useLayoutEffect, type RefObject } from 'react'
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from './motion'

/**
 * Declarative scroll motion for a section:
 *   [data-split]          heading → masked line reveal
 *   [data-reveal]         fade + rise (optional data-delay)
 *   [data-clip]           image wrapper → clip-path wipe, inner <img> settles from 1.2 scale
 *   [data-parallax="n"]   drift on scroll (n = strength, e.g. 0.15)
 */
function splitHeadings(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.25,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
    })
  })
}

export function useReveal(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return

    let alive = true
    const ctx = gsap.context(() => {
      // split headings only once webfonts are in, so line breaks are measured correctly
      document.fonts.ready.then(() => {
        if (!alive) return
        ctx.add(() => splitHeadings(root))
      })

      const reveals = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-reveal]'))
      if (reveals.length) {
        gsap.set(reveals, { y: 36, autoAlpha: 0 })
        ScrollTrigger.batch(reveals, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              autoAlpha: 1,
              duration: 1.1,
              ease: 'expo.out',
              stagger: 0.08,
              delay: Number((batch[0] as HTMLElement).dataset.delay ?? 0),
            }),
        })
      }

      root.querySelectorAll<HTMLElement>('[data-clip]').forEach((el) => {
        const img = el.querySelector('img')
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
        if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1)
      })

      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const k = Number(el.dataset.parallax || 0.15)
        gsap.fromTo(
          el,
          { yPercent: k * 50 },
          { yPercent: -k * 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
    }, root)

    return () => {
      alive = false
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
