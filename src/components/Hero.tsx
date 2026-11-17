import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from '../lib/motion'
import { useOpenState } from '../lib/hours'
import { BRANCHES, RESTAURANT } from '../data/restaurant'
import { useAnchorClick } from './Nav'
import Img from './Img'
import type { EmberScene } from '../three/EmberScene'

type Props = { start: boolean; onReady: () => void }

export default function Hero({ start, onReady }: Props) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<EmberScene | null>(null)
  const [fallback, setFallback] = useState(false)
  const garapan = BRANCHES[0]
  const status = useOpenState(garapan.hours)
  const onAnchor = useAnchorClick()
  const readyCalled = useRef(false)

  const ready = () => {
    if (readyCalled.current) return
    readyCalled.current = true
    onReady()
  }

  // Boot the WebGL scene (code-split) or fall back to photography
  useEffect(() => {
    let disposed = false
    let io: IntersectionObserver | null = null
    ;(async () => {
      const mod = await import('../three/EmberScene')
      if (disposed || !stage.current) return
      if (!mod.webglAvailable()) {
        setFallback(true)
        ready()
        return
      }
      try {
        const scene = new mod.EmberScene(stage.current, { reducedMotion: prefersReducedMotion(), onFirstFrame: ready })
        sceneRef.current = scene
        io = new IntersectionObserver(([e]) => scene.setActive(e.isIntersecting), { threshold: 0 })
        io.observe(section.current!)
      } catch (err) {
        console.warn('WebGL scene failed, using photo fallback', err)
        setFallback(true)
        ready()
      }
    })()
    return () => {
      disposed = true
      io?.disconnect()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Hidden state before the intro + scroll-linked exit
  useLayoutEffect(() => {
    const root = section.current
    if (!root) return
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion()) {
        gsap.set('[data-h-fade]', { autoAlpha: 0, y: 24 })
        gsap.set('[data-h-title] .h-word', { yPercent: 105 })
      }
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => sceneRef.current?.setScroll(self.progress),
      })
      if (!prefersReducedMotion()) {
        gsap.to(content.current, {
          yPercent: -18,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: '75% top', scrub: true },
        })
        gsap.to('[data-h-veil]', { opacity: 1, ease: 'none', scrollTrigger: { trigger: root, start: '35% top', end: 'bottom top', scrub: true } })
      }
    }, root)
    return () => ctx.revert()
  }, [])

  // Intro once the loader lifts
  useLayoutEffect(() => {
    if (!start || !section.current) return
    sceneRef.current?.playIntro()
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.35 })
      tl.to('[data-h-title] .h-word', { yPercent: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12 })
      const tag = section.current!.querySelector('[data-h-tagline]')
      if (tag) {
        const split = SplitText.create(tag, { type: 'words', mask: 'words' })
        tl.from(split.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.025 }, 0.7)
      }
      tl.to('[data-h-fade]', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.9)
    }, section)
    return () => ctx.revert()
  }, [start])

  return (
    <section
      ref={section}
      id="top"
      aria-label="Kanto Diyes, Original Bacolod chicken inasal"
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-char"
    >
      <div ref={stage} className="absolute inset-0">
        {fallback && (
          <Img name="inasal-hero" alt="Chicken inasal served on banana leaf with garlic rice at Kanto Diyes" priority className="h-full w-full opacity-60" />
        )}
      </div>

      {/* atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_45%,transparent_35%,rgb(13_11_9/0.75)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-char to-transparent" />
      <div data-h-veil aria-hidden="true" className="pointer-events-none absolute inset-0 bg-char opacity-0" />

      <div ref={content} className="container-x relative z-10 flex h-full flex-col justify-between pb-8 pt-28 sm:pb-10">
        <div data-h-fade className="flex items-center justify-between gap-4">
          <p className="eyebrow text-bone/80">
            {RESTAURANT.alias} <span className="text-ember">·</span> Garapan, Saipan
          </p>
          <p className="eyebrow hidden text-bone/60 sm:block">Est. {RESTAURANT.opened}</p>
        </div>

        <div className="flex flex-col items-center text-center">
          <p data-h-fade className="mb-5 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-char/30 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-calamansi uppercase backdrop-blur-md">
            <span aria-hidden="true">★</span> Original Bacolod Inasal
          </p>
          <h1 data-h-title className="select-none">
            <span className="sr-only">Kanto Diyes</span>
            <span aria-hidden="true" className="block overflow-hidden pb-[0.04em]">
              <span className="h-word display block text-[clamp(5.2rem,21vw,19rem)] text-cream drop-shadow-[0_10px_40px_rgba(0,0,0,0.5)]">Kanto</span>
            </span>
            <span aria-hidden="true" className="-mt-[0.18em] -mb-[0.2em] block overflow-hidden">
              <span className="h-word ember-text inline-block px-[0.08em] pb-[0.24em] font-serif text-[clamp(3.6rem,13vw,11.5rem)] leading-[0.9] font-normal italic">Diyes</span>
            </span>
          </h1>
          <p data-h-tagline className="mt-6 max-w-[34rem] text-balance text-base text-bone sm:text-lg">
            Chicken inasal the Bacolod way, grilled over glowing charcoal on a Garapan street corner.
          </p>
          <div data-h-fade className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a href="#menu" onClick={onAnchor} className="btn btn-ember">
              Explore the menu
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8l6 6 6-6" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
            </a>
            <a href="#contact" onClick={onAnchor} className="btn btn-ghost">
              Reserve a table
            </a>
          </div>
        </div>

        <div data-h-fade className="grid grid-cols-2 items-end gap-4 text-xs sm:grid-cols-3">
          <a href="#locations" onClick={onAnchor} className="group flex items-center gap-3 text-bone">
            <span className={`live-dot ${status.open ? 'bg-[#7ddc6a]' : 'bg-ember'}`} aria-hidden="true" />
            <span>
              <span className="block font-semibold text-cream">{status.label}</span>
              <span className="text-bone/70 group-hover:text-cream">Garapan · daily 11–2 &amp; 5–9</span>
            </span>
          </a>
          <div className="hidden flex-col items-center gap-2 sm:flex" aria-hidden="true">
            <span className="eyebrow text-[0.6rem] text-bone/50">Scroll</span>
            <span className="scroll-cue" />
          </div>
          <a href={RESTAURANT.google.url} target="_blank" rel="noreferrer" className="justify-self-end text-right text-bone hover:text-cream">
            <span className="block font-semibold text-cream">
              <span className="text-calamansi">★</span> {RESTAURANT.google.rating} on Google
            </span>
            <span className="text-bone/70">{RESTAURANT.google.reviews} reviews</span>
          </a>
        </div>
      </div>
    </section>
  )
}
