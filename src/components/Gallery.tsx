import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, lockScroll, prefersReducedMotion } from '../lib/motion'
import { useReveal } from '../lib/useReveal'
import Img, { imgMeta, type ImageName } from './Img'

type Shot = { name: ImageName; caption: string; span: string }

const SHOTS: Shot[] = [
  { name: 'storefront-night', caption: 'Kanto 10 Garapan after dark', span: 'col-span-2 lg:col-span-7 lg:row-span-2 aspect-[4/3] lg:aspect-auto' },
  { name: 'inasal-plate', caption: 'Chicken inasal on banana leaf with garlic rice and atchara', span: 'lg:col-span-5 aspect-[3/4] lg:aspect-[5/4]' },
  { name: 'halo-halo', caption: 'Halo-halo overload', span: 'lg:col-span-5 aspect-[3/4] lg:aspect-[5/4]' },
  { name: 'prawns-ribs', caption: 'Grilled prawns with a side of pork ribs', span: 'lg:col-span-4 aspect-[3/4]' },
  { name: 'shell-cabinet', caption: 'The shell cabinet inside Kanto Garapan', span: 'lg:col-span-4 aspect-[3/4]' },
  { name: 'batchoy-dry', caption: 'Original La Paz batchoy', span: 'col-span-2 lg:col-span-4 aspect-[4/3] lg:aspect-[3/4]' },
  { name: 'ribs-chicken', caption: 'Pork rib and chicken inasal sets', span: 'lg:col-span-5 aspect-[3/4] lg:aspect-[4/5]' },
  { name: 'takeout-beach', caption: 'Takeout, Saipan-style: lunch facing the water', span: 'lg:col-span-7 aspect-[3/4] lg:aspect-auto' },
  { name: 'wall-sign', caption: '“Best Chicken Inasal on the Island”, the sign on the wall', span: 'col-span-2 lg:col-span-6 aspect-[4/3]' },
  { name: 'pork-ribs', caption: 'Pork rib BBQ with atchara and dipping sauce', span: 'col-span-2 lg:col-span-6 aspect-[4/3]' },
]

function Lightbox({ index, onClose, onNav }: { index: number; onClose: () => void; onNav: (d: number) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const startX = useRef<number | null>(null)
  const shot = SHOTS[index]

  useLayoutEffect(() => {
    lockScroll(true)
    closeBtn.current?.focus()
    if (!prefersReducedMotion()) gsap.fromTo(root.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 })
    return () => lockScroll(false)
  }, [])

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(root.current!.querySelector('[data-lb-img]'), { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'expo.out' })
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
      if (e.key === 'Tab') {
        const f = root.current!.querySelectorAll<HTMLElement>('button')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onNav])

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${SHOTS.length}: ${shot.caption}`}
      className="fixed inset-0 z-[80] flex flex-col bg-char/95 backdrop-blur-xl"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 60) onNav(dx < 0 ? 1 : -1)
        startX.current = null
      }}
    >
      <div className="container-x flex h-20 items-center justify-between text-sm text-bone">
        <span className="tabular-nums">
          {String(index + 1).padStart(2, '0')} / {String(SHOTS.length).padStart(2, '0')}
        </span>
        <button ref={closeBtn} type="button" onClick={onClose} className="btn btn-ghost !py-2.5" aria-label="Close gallery">
          Close <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <Img data-lb-img key={shot.name} name={shot.name} alt={shot.caption} sizes="90vw" priority fit="contain" className="max-h-full max-w-full rounded-xl" style={{ width: 'auto', height: 'auto' }} />
        <button type="button" onClick={() => onNav(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-cream/20 text-cream hover:bg-cream hover:text-char sm:grid">
          ←
        </button>
        <button type="button" onClick={() => onNav(1)} aria-label="Next photo" className="absolute right-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-cream/20 text-cream hover:bg-cream hover:text-char sm:grid">
          →
        </button>
      </div>
      <div className="container-x flex min-h-24 flex-col justify-center gap-1 py-4 text-center">
        <p className="font-serif text-lg italic text-cream">{shot.caption}</p>
        <p className="text-xs text-bone/60">Photo: {imgMeta(shot.name).credit}</p>
      </div>
    </div>
  )
}

export default function Gallery() {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  useReveal(root)

  const close = useCallback(() => {
    setOpen(null)
    requestAnimationFrame(() => lastFocus.current?.focus())
  }, [])
  const nav = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + SHOTS.length) % SHOTS.length)), [])

  return (
    <section ref={root} id="gallery" aria-labelledby="gallery-title" className="relative bg-char py-28 text-cream sm:py-36">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-flame">
              <span className="h-px w-10 bg-flame" /> Gallery
            </p>
            <h2 id="gallery-title" className="display text-[clamp(3.6rem,10vw,9rem)]">
              <span data-split className="block">Around</span>
              <span data-split className="block font-serif text-[0.7em] font-normal normal-case italic tracking-normal text-flame">the grill</span>
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-bone">
            Real plates and real rooms, from Kanto’s own page and the diners who keep posting it.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12 lg:gap-5">
          {SHOTS.map((s, i) => (
            <figure key={s.name} className={`group relative overflow-hidden rounded-2xl bg-ash ${s.span}`} data-clip>
              <button
                type="button"
                data-cursor="view"
                onClick={(e) => {
                  lastFocus.current = e.currentTarget
                  setOpen(i)
                }}
                className="absolute inset-0 block h-full w-full"
                aria-label={`Open photo: ${s.caption}`}
              >
                <Img name={s.name} alt={s.caption} sizes="(min-width:1024px) 45vw, 50vw" className="h-full w-full transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]" />
                <span className="absolute inset-0 bg-gradient-to-t from-char/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-3 p-5 text-left font-serif text-[0.95rem] italic text-cream opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {s.caption}
                </figcaption>
              </button>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-xs text-bone/45">Photos from the Kanto 10 Facebook page and diners on Google Maps.</p>
      </div>
      {open !== null && <Lightbox index={open} onClose={close} onNav={nav} />}
    </section>
  )
}
