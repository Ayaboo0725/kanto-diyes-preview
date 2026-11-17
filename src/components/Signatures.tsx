import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/motion'
import { useReveal } from '../lib/useReveal'
import { SIGNATURES } from '../data/menu'
import { useAnchorClick } from './Nav'
import Img from './Img'

/** Photos that are crops of the restaurant's flyer stay framed, not full-bleed. */
const isCard = (name: string) => name.startsWith('set-')

export default function Signatures() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const onAnchor = useAnchorClick()
  useReveal(root)

  // Lazy images inside a sideways-moving track can pop in late: switch them to
  // eager loading once the section is within two viewports.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
        io.disconnect()
      },
      { rootMargin: '200% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (!root.current) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!
      const distance = () => t.scrollWidth - window.innerWidth
      const tween = gsap.to(t, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => progress.current && (progress.current.style.transform = `scaleX(${self.progress})`),
        },
      })
      t.querySelectorAll<HTMLElement>('[data-sig]').forEach((panel) => {
        const img = panel.querySelector('[data-sig-img]')
        const txt = panel.querySelectorAll('[data-sig-txt]')
        gsap.fromTo(img, { xPercent: 12, scale: 1.15 }, { xPercent: -12, scale: 1, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
        gsap.from(txt, {
          y: 60,
          autoAlpha: 0,
          stagger: 0.07,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 70%', toggleActions: 'play none none reverse' },
        })
      })
    })
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      root.current!.querySelectorAll<HTMLElement>('[data-sig]').forEach((panel) => {
        gsap.from(panel.querySelectorAll('[data-sig-txt]'), { y: 40, autoAlpha: 0, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 75%', once: true } })
        const frame = panel.querySelector('[data-sig-frame]')
        gsap.fromTo(frame, { clipPath: 'inset(12% 8% 12% 8% round 1.5rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 1.5rem)', ease: 'none', scrollTrigger: { trigger: panel, start: 'top 90%', end: 'top 35%', scrub: true } })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={root} id="signatures" aria-labelledby="sig-title" className="relative bg-char text-cream">
      <div className="container-x pb-14 pt-32 sm:pt-40">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-flame">
              <span className="h-px w-10 bg-flame" /> Signature plates
            </p>
            <h2 id="sig-title" className="display text-[clamp(3.6rem,11vw,10rem)]">
              <span data-split className="block">Off the</span>
              <span data-split className="block text-outline text-flame">coals</span>
            </h2>
          </div>
          <p data-reveal className="max-w-md text-lg leading-relaxed text-bone lg:col-span-5 lg:justify-self-end">
            The plates Kanto is known for, and the ones diners write about. Everything from the grill comes on banana leaf with garlic-topped rice.
          </p>
        </div>
      </div>

      <div ref={pin} className="relative lg:h-[100svh] lg:overflow-hidden">
        <div ref={track} className="flex flex-col gap-24 pb-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-0 lg:pb-0 lg:pl-[6vw]">
          {SIGNATURES.map((s, i) => {
            const card = isCard(s.image)
            return (
              <article
                key={s.id}
                data-sig
                aria-label={s.name}
                className="container-x grid items-center gap-8 lg:h-full lg:w-[min(86vw,1280px)] lg:max-w-none lg:shrink-0 lg:grid-cols-12 lg:gap-10 lg:px-[3vw]"
              >
                <div className={`relative lg:col-span-7 ${i % 2 ? 'lg:order-2' : ''}`}>
                  <div
                    data-sig-frame
                    className={`relative overflow-hidden rounded-[1.5rem] bg-ash ${
                      card ? 'mx-auto aspect-[4/3] w-full max-w-[640px] lg:h-[58vh] lg:w-auto lg:max-w-none' : 'aspect-[4/5] lg:aspect-auto lg:h-[76vh]'
                    }`}
                  >
                    <div data-sig-img className="absolute inset-[-6%]">
                      <Img name={s.image} alt={`${s.name} at Kanto Diyes`} sizes="(min-width:1024px) 52vw, 100vw" className="h-full w-full" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-char/50 via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full bg-char/60 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur">
                      {s.meta}
                    </span>
                  </div>
                </div>
                <div className={`lg:col-span-5 ${i % 2 ? 'lg:order-1' : ''}`}>
                  <p data-sig-txt className="display text-[clamp(4rem,9vw,8rem)] text-transparent [-webkit-text-stroke:1px_rgb(244_236_220/0.25)]">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <p data-sig-txt className="mt-2 font-serif text-lg italic text-flame">{s.local}</p>
                  <h3 data-sig-txt className="display mt-2 text-[clamp(2.8rem,5.4vw,5.25rem)]">{s.name}</h3>
                  <p data-sig-txt className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-bone">{s.copy}</p>
                </div>
              </article>
            )
          })}
          <div className="container-x flex items-center lg:h-full lg:w-[60vw] lg:shrink-0 lg:justify-center">
            <a href="#menu" onClick={onAnchor} className="group block text-center">
              <span className="eyebrow text-bone/70">Hungry yet?</span>
              <span className="display mt-4 block text-[clamp(3rem,7vw,6.5rem)] transition-colors duration-500 group-hover:text-flame">See the full menu</span>
              <span className="mx-auto mt-6 grid h-16 w-16 place-items-center rounded-full border border-cream/30 transition-all duration-500 group-hover:scale-110 group-hover:border-flame group-hover:bg-flame group-hover:text-char">
                <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2l6 6-6 6" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
              </span>
            </a>
          </div>
        </div>
        <div className="absolute bottom-8 left-[6vw] right-[6vw] hidden h-px bg-cream/10 lg:block" aria-hidden="true">
          <div ref={progress} className="h-full origin-left scale-x-0 bg-flame" />
        </div>
      </div>
    </section>
  )
}
