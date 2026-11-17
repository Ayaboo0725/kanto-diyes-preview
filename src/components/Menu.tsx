import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'
import { useReveal } from '../lib/useReveal'
import { CATEGORIES, MENU, type MenuCategory, type MenuItem } from '../data/menu'
import { BRANCHES } from '../data/restaurant'
import Img, { imgSrc } from './Img'

const TAG_STYLE: Record<string, string> = {
  Signature: 'bg-annatto text-cream',
  'Google favorite': 'bg-char text-cream',
  New: 'bg-calamansi text-char',
  'Ask today': 'border border-char/25 text-char/70',
}

function Row({ item, onHover }: { item: MenuItem; onHover: (i: MenuItem | null) => void }) {
  return (
    <li
      data-menu-row
      onMouseEnter={() => item.image && onHover(item)}
      onMouseLeave={() => onHover(null)}
      className="group relative grid grid-cols-[auto_1fr] gap-x-4 border-b border-char/12 py-6 sm:grid-cols-[1fr_auto] sm:gap-x-8"
    >
      {item.image && (
        <div className="row-span-2 h-16 w-16 overflow-hidden rounded-xl sm:hidden">
          <Img name={item.image} alt="" sizes="64px" className="h-full w-full" />
        </div>
      )}
      <div className={item.image ? '' : 'col-span-2 sm:col-span-1'}>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h4 className="display text-[1.85rem] leading-none transition-colors duration-300 group-hover:text-annatto sm:text-[2.2rem]">{item.name}</h4>
          {item.local && <span className="font-serif text-[0.95rem] italic text-char/55">{item.local}</span>}
        </div>
        <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-char/70">{item.description}</p>
        {item.tags && (
          <div className="mt-3 flex flex-wrap gap-2">
            {item.tags.map((t) => (
              <span key={t} className={`rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] ${TAG_STYLE[t]}`}>
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
      {item.price && <p className="col-start-2 mt-3 font-serif text-xl sm:col-start-auto sm:mt-0 sm:self-start">{item.price}</p>}
    </li>
  )
}

export default function Menu() {
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const previewImg = useRef<HTMLImageElement>(null)
  const [cat, setCat] = useState<MenuCategory>('grill')
  const [hover, setHover] = useState<MenuItem | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  useReveal(root)

  const items = MENU.filter((m) => m.category === cat)
  const category = CATEGORIES.find((c) => c.id === cat)!
  const featured = category.feature

  // Animate rows on category change
  useLayoutEffect(() => {
    if (!list.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-menu-row]', { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.05 })
      gsap.fromTo('[data-menu-feature]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.inOut' })
    }, list)
    return () => ctx.revert()
  }, [cat])

  // Cursor-following dish preview (desktop)
  useLayoutEffect(() => {
    const el = preview.current
    if (!el || !isFinePointer()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })
    const move = (e: MouseEvent) => {
      xTo(e.clientX + 24)
      yTo(e.clientY - 120)
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  useLayoutEffect(() => {
    const el = preview.current
    if (!el || !isFinePointer()) return
    if (hover?.image && previewImg.current) previewImg.current.src = imgSrc(hover.image, 480)
    gsap.to(el, { autoAlpha: hover ? 1 : 0, scale: hover ? 1 : 0.85, rotate: hover ? -3 : 0, duration: 0.45, ease: 'expo.out' })
  }, [hover])

  const onTabKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + CATEGORIES.length) % CATEGORIES.length
    setCat(CATEGORIES[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <section ref={root} id="menu" aria-labelledby="menu-title" className="paper relative pb-28 pt-32 sm:pt-40">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-annatto">
              <span className="h-px w-10 bg-annatto" /> The menu
            </p>
            <h2 id="menu-title" className="display text-[clamp(4rem,12vw,11rem)]">
              <span data-split className="block">Grill, bowl</span>
              <span data-split className="block font-serif text-[0.62em] normal-case italic font-normal tracking-normal text-annatto">&amp; something cold</span>
            </h2>
          </div>
          <div data-reveal className="rounded-3xl border border-char/12 bg-rice/70 p-6 text-sm leading-relaxed text-char/75 lg:col-span-5">
            <p className="font-semibold text-char">Prices aren’t published online yet.</p>
            <p className="mt-1">
              Call to order ahead or ask at the counter. Garapan{' '}
              <a className="whitespace-nowrap font-semibold text-annatto link-underline" href={BRANCHES[0].phoneHref}>
                {BRANCHES[0].phone}
              </a>{' '}
              · Vegas{' '}
              <a className="whitespace-nowrap font-semibold text-annatto link-underline" href={BRANCHES[1].phoneHref}>
                {BRANCHES[1].phone}
              </a>
            </p>
          </div>
        </div>

        <div data-reveal role="tablist" aria-label="Menu categories" className="mt-14 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] sm:mt-20">
          {CATEGORIES.map((c, i) => (
            <button
              key={c.id}
              ref={(el) => void (tabs.current[i] = el)}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={cat === c.id}
              aria-controls={`panel-${c.id}`}
              tabIndex={cat === c.id ? 0 : -1}
              onClick={() => setCat(c.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`shrink-0 rounded-full border px-5 py-3 text-left transition-colors duration-300 sm:px-6 ${
                cat === c.id ? 'border-char bg-char text-cream' : 'border-char/20 text-char/70 hover:border-char/60 hover:text-char'
              }`}
            >
              <span className="block text-[0.6rem] font-bold uppercase tracking-[0.2em] opacity-60">{c.kicker}</span>
              <span className="block font-semibold">{c.label}</span>
            </button>
          ))}
        </div>

        <div ref={list} id={`panel-${cat}`} role="tabpanel" aria-labelledby={`tab-${cat}`} className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              {featured && (
                <figure>
                  <div data-menu-feature className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-ash">
                    <Img key={featured.image} name={featured.image} alt={featured.alt} sizes="(min-width:1024px) 38vw, 100vw" className="h-full w-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-char/80 via-char/0 to-transparent" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-6 text-cream">
                      <p className="eyebrow text-[0.62rem] text-calamansi">Featured</p>
                      <p className="display mt-2 text-4xl">{featured.name}</p>
                    </figcaption>
                  </div>
                </figure>
              )}
              <p className="mt-6 font-serif text-[1.05rem] italic leading-relaxed text-char/70">{category.blurb}</p>
            </div>
          </aside>
          <ul className="lg:col-span-7 lg:pt-2">
            {items.map((m) => (
              <Row key={m.id} item={m} onHover={setHover} />
            ))}
          </ul>
        </div>
      </div>

      {/* floating preview */}
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-30 hidden h-52 w-40 overflow-hidden rounded-2xl opacity-0 shadow-[0_30px_60px_-20px_rgba(13,11,9,0.6)] lg:block"
      >
        <img ref={previewImg} alt="" className="h-full w-full object-cover" />
      </div>
    </section>
  )
}
