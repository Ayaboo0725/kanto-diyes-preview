import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { useReveal } from '../lib/useReveal'
import { RESTAURANT } from '../data/restaurant'
import Img from './Img'

export default function Voices() {
  const root = useRef<HTMLElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const { google } = RESTAURANT
  const max = Math.max(...google.topics.map((t) => t.count))
  useReveal(root)

  useLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const counter = { v: 0 }
      gsap.to(counter, {
        v: google.rating,
        duration: 2.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: num.current, start: 'top 85%', once: true },
        onUpdate: () => {
          if (num.current) num.current.textContent = counter.v.toFixed(1)
        },
      })
      gsap.from('[data-bar]', { scaleX: 0, duration: 1.6, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '[data-bars]', start: 'top 80%', once: true } })
      root.current!.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count)
        const o = { v: 0 }
        gsap.to(o, { v: target, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate: () => void (el.textContent = String(Math.round(o.v))) })
      })
    }, root)
    return () => ctx.revert()
  }, [google.rating])

  return (
    <section ref={root} id="reviews" aria-labelledby="voices-title" className="relative overflow-hidden bg-leaf-deep py-28 text-cream sm:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/2 h-[60rem] w-[60rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(63_132_54/0.35),transparent_60%)]" />
      <div className="container-x relative grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-calamansi">
            <span className="h-px w-10 bg-calamansi" /> What diners say
          </p>
          <h2 id="voices-title" className="sr-only">
            Rated {google.rating} out of 5 on Google
          </h2>
          <div data-reveal className="flex items-start gap-4">
            <span ref={num} className="display text-[clamp(8rem,22vw,15rem)] text-cream">
              {google.rating.toFixed(1)}
            </span>
            <div className="mt-6 sm:mt-10">
              <div className="flex gap-1 text-2xl text-calamansi" aria-hidden="true">
                ★★★★★
              </div>
              <p className="mt-2 text-sm text-bone">
                from <strong className="text-cream">{google.reviews}</strong> Google reviews
              </p>
            </div>
          </div>
          <p data-reveal className="mt-6 max-w-sm font-serif text-xl italic leading-snug text-bone">
            The owner gets more mentions than any dish on the menu.
          </p>
          <a data-reveal href={google.url} target="_blank" rel="noreferrer" className="btn btn-ghost mt-10">
            Read the reviews on Google
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
          </a>
        </div>

        <div className="lg:col-span-7 lg:pl-10">
          <h3 data-reveal className="eyebrow text-bone/70">Most-mentioned in reviews</h3>
          <ul data-bars className="mt-8 space-y-7">
            {google.topics.map((t) => (
              <li key={t.label} data-reveal>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="display text-[clamp(1.8rem,3.4vw,2.8rem)]">{t.label}</span>
                  <span className="font-serif text-lg italic text-bone">
                    <span data-count={t.count}>{t.count}</span> mentions
                  </span>
                </div>
                <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-cream/10">
                  <div data-bar className="h-full origin-left rounded-full bg-gradient-to-r from-calamansi to-flame" style={{ width: `${(t.count / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div data-reveal className="mt-14 flex items-center gap-5 rounded-3xl border border-cream/10 bg-char/20 p-4 pr-6 backdrop-blur">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
              <Img name="takeout-beach" alt="Kanto takeout boxes of grilled meat and rice opened in a car facing the ocean" sizes="80px" className="h-full w-full" />
            </div>
            <p className="text-sm leading-relaxed text-bone">
              Dine in, take out or get it delivered. One diner on Google shared their takeout from the beach.
            </p>
          </div>
          <p className="mt-6 text-xs text-bone/50">Review topics and counts as shown on Google Maps, {google.checked}.</p>
        </div>
      </div>
    </section>
  )
}
