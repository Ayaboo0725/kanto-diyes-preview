import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { gsap, lockScroll, prefersReducedMotion, scrollToTarget } from '../lib/motion'
import { BRANCHES } from '../data/restaurant'
import Logo from './Logo'

export const NAV_LINKS = [
  { href: '#story', label: 'Our Story' },
  { href: '#menu', label: 'Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#locations', label: 'Locations' },
  { href: '#contact', label: 'Contact' },
]

export function useAnchorClick(after?: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute('href') || ''
    if (!href.startsWith('#')) return
    e.preventDefault()
    history.replaceState(null, '', href === '#top' ? location.pathname : href)
    if (after) {
      // closing the mobile overlay unlocks scrolling on the next render; scroll after that
      after()
      window.setTimeout(() => scrollToTarget(href, href === '#top' ? 0 : -10), 30)
    } else {
      scrollToTarget(href, href === '#top' ? 0 : -10)
    }
  }
}

export default function Nav({ show }: { show: boolean }) {
  const bar = useRef<HTMLElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const onAnchor = useAnchorClick(() => setOpen(false))

  // Solid background + hide-on-scroll-down
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setSolid(y > 60)
      setHidden(y > window.innerHeight * 0.9 && y > last + 4)
      if (y < last - 4) setHidden(false)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Active section
  useEffect(() => {
    // observe every section so non-nav sections (signatures, reviews) clear the highlight
    const ids = ['top', 'story', 'signatures', 'menu', 'reviews', 'gallery', 'locations', 'contact']
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [])

  // Entrance after the loader
  useLayoutEffect(() => {
    if (!bar.current) return
    if (!show) {
      gsap.set(bar.current, { yPercent: -110, autoAlpha: 0 })
      return
    }
    gsap.to(bar.current, { yPercent: 0, autoAlpha: 1, duration: prefersReducedMotion() ? 0 : 1.1, ease: 'expo.out', delay: 0.9 })
  }, [show])

  // Mobile overlay
  useLayoutEffect(() => {
    const el = overlay.current
    if (!el) return
    lockScroll(open)
    if (open) {
      gsap.set(el, { display: 'flex' })
      gsap.fromTo(el, { clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }, { clipPath: 'circle(150% at calc(100% - 2.5rem) 2.5rem)', duration: 0.9, ease: 'expo.inOut' })
      gsap.fromTo(el.querySelectorAll('[data-m-item]'), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.3 })
      el.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
    } else if (el.style.display === 'flex') {
      gsap.to(el, { clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)', duration: 0.7, ease: 'expo.inOut', onComplete: () => void gsap.set(el, { display: 'none' }) })
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,translate] duration-500 ${
          solid && !open ? 'border-b border-cream/10 bg-char/75 backdrop-blur-xl' : 'border-b border-transparent'
        } ${hidden && !open ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <nav aria-label="Primary" className="container-x flex h-[4.5rem] items-center justify-between gap-6">
          <a href="#top" onClick={onAnchor} className="relative z-10 text-cream" aria-label="Kanto Diyes, back to top">
            <Logo />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={onAnchor}
                  aria-current={active === l.href.slice(1) ? 'true' : undefined}
                  className="group relative block px-4 py-2 text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-cream/75 transition-colors hover:text-cream aria-[current]:text-cream"
                >
                  <span className="relative inline-block overflow-hidden align-top">
                    <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">{l.label}</span>
                    <span aria-hidden="true" className="absolute inset-0 block translate-y-full text-flame transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0">
                      {l.label}
                    </span>
                  </span>
                  <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 scale-0 rounded-full bg-ember transition-transform duration-300 group-aria-[current]:scale-100" />
                </a>
              </li>
            ))}
          </ul>

          <div className="relative z-10 flex items-center gap-3">
            <a href="#contact" onClick={onAnchor} className="btn btn-ember hidden !py-3 text-sm sm:inline-flex">
              Reserve a table
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid h-12 w-12 place-items-center rounded-full border border-cream/25 text-cream lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all duration-500 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <div
        ref={overlay}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-annatto px-6 pb-10 pt-28 text-char"
        style={{ display: 'none' }}
      >
        <ul className="space-y-1">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <a data-m-item href={l.href} onClick={onAnchor} className="display flex items-baseline gap-4 text-[clamp(3rem,14vw,5.5rem)]">
                <span className="font-sans text-xs font-bold tracking-widest text-char/60">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="grid gap-3 text-sm font-semibold sm:grid-cols-2">
          {BRANCHES.map((b) => (
            <a key={b.id} href={b.phoneHref} className="flex items-center justify-between rounded-2xl bg-char/10 px-5 py-4">
              <span>
                Call {b.name}
                <span className="block text-xs font-medium opacity-70">{b.short}</span>
              </span>
              <span>{b.phone}</span>
            </a>
          ))}
        </div>
      </div>
    </>
  )
}
