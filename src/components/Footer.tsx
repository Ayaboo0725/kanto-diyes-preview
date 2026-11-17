import { useRef } from 'react'
import { useReveal } from '../lib/useReveal'
import { slotsLabel } from '../lib/hours'
import { BRANCHES, RESTAURANT, SOURCES } from '../data/restaurant'
import { NAV_LINKS, useAnchorClick } from './Nav'
import Img from './Img'

export default function Footer() {
  const root = useRef<HTMLElement>(null)
  const onAnchor = useAnchorClick()
  useReveal(root)
  return (
    <footer ref={root} className="relative overflow-hidden bg-char pt-24 text-cream">
      <div className="container-x">
        <div className="grid gap-14 border-b border-cream/10 pb-16 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-4">
            <div className="w-48 overflow-hidden rounded-2xl bg-black ring-1 ring-cream/10">
              <Img name="logo-rooster" alt="Kanto 10 logo: a rooster giving a thumbs-up over the words Kanto 10, BBQ Takeout and Dine In" sizes="192px" fit="contain" className="h-auto w-full" />
            </div>
            <p className="mt-6 max-w-xs font-serif text-lg italic leading-snug text-bone">
              Original Bacolod chicken inasal and charcoal BBQ, from a street corner in Garapan.
            </p>
          </div>

          <nav data-reveal aria-label="Footer" className="lg:col-span-2">
            <h3 className="eyebrow text-[0.65rem] text-bone/55">Explore</h3>
            <ul className="mt-5 space-y-2.5">
              {[{ href: '#top', label: 'Home' }, ...NAV_LINKS, { href: '#signatures', label: 'Signature plates' }, { href: '#reviews', label: 'Reviews' }].map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={onAnchor} className="link-underline text-bone hover:text-cream">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {BRANCHES.map((b) => (
            <div data-reveal key={b.id} className="lg:col-span-3">
              <h3 className="eyebrow text-[0.65rem] text-bone/55">{b.name}</h3>
              <address className="mt-5 space-y-1 not-italic text-bone">
                {b.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              <p className="mt-4 text-sm text-bone">
                <span className="text-cream">Daily</span> {slotsLabel(b.hours)}
              </p>
              <a href={b.phoneHref} className="display mt-4 inline-block text-3xl text-cream hover:text-flame">
                {b.phone}
              </a>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 py-8 text-sm text-bone">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={`mailto:${RESTAURANT.email}`} className="link-underline hover:text-cream">
              {RESTAURANT.email}
            </a>
            <a href={RESTAURANT.facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-cream">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z" />
              </svg>
              Kanto 10 on Facebook
            </a>
            <span>Dine-in · Takeout · Delivery</span>
          </div>
          <a href="#top" onClick={onAnchor} className="inline-flex items-center gap-2 font-semibold text-cream hover:text-flame">
            Back to top
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V2M2 8l6-6 6 6" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
          </a>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
        <p className="display translate-y-[18%] whitespace-nowrap text-center text-[19.5vw] leading-none text-transparent [-webkit-text-stroke:1px_rgb(244_236_220/0.14)]">Kanto Diyes</p>
      </div>

      <div className="relative border-t border-cream/10 bg-char">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-bone/50 lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Kanto Diyes (Kanto 10), Garapan, Saipan. All rights reserved.</p>
          <p>
            Photos: Kanto 10 Facebook page &amp; Google Maps diners. Details verified Nov 2026 via{' '}
            {SOURCES.map((s, i) => (
              <span key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-cream/20 underline-offset-2 hover:text-cream">
                  {s.label}
                </a>
                {i < SOURCES.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}
