import { useLayoutEffect, useRef } from 'react'
import { useReveal } from '../lib/useReveal'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { MILESTONES, RESTAURANT } from '../data/restaurant'
import Img from './Img'

const STATS = [
  { value: '2023', label: 'Opened in Garapan' },
  { value: '50', label: 'Seats on the corner' },
  { value: '2', label: 'Kanto locations' },
  { value: `${RESTAURANT.google.rating}★`, label: `${RESTAURANT.google.reviews} Google reviews` },
]

export default function Story() {
  const root = useRef<HTMLElement>(null)
  const line = useRef<HTMLDivElement>(null)
  useReveal(root)

  useLayoutEffect(() => {
    if (!line.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line.current,
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: line.current, start: 'top 80%', end: 'top 30%', scrub: true } },
      )
    })
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="story" aria-labelledby="story-title" className="paper relative overflow-hidden pb-28 pt-36 sm:pt-44">
      <div className="container-x">
        <p data-reveal className="eyebrow mb-8 flex items-center gap-3 text-annatto">
          <span className="h-px w-10 bg-annatto" /> Our story
        </p>
        <h2 id="story-title" className="max-w-[15ch] font-serif text-[clamp(2.8rem,7.4vw,7.2rem)] leading-[0.95] tracking-[-0.02em]">
          <span data-split className="block">Kanto means corner.</span>
          <span data-split className="block italic text-annatto">Diyes means ten.</span>
        </h2>

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 text-[1.075rem] leading-relaxed text-char/80 lg:col-span-5 lg:pt-10">
            <p data-reveal className="text-xl leading-snug text-char sm:text-2xl">
              This corner is Flores Rosa Street at Alaihai Avenue in Garapan, just behind Dollar Days.
            </p>
            <p data-reveal>
              Kanto Diyes opened here in September 2023 as a simple hole-in-the-wall with twenty seats and a charcoal grill, cooking the food of
              Iloilo, Bacolod and Cebu for Saipan: Bacolod chicken inasal, grilled squid, kansi, balbacua.
            </p>
            <p data-reveal>
              Twenty seats were never going to be enough. In 2024 the restaurant took over the space next door and doubled to fifty seats, and in 2026 a second Kanto
              opened upstairs at Saipan Vegas. It still runs on the coals, and on owner <strong className="font-semibold text-char">{RESTAURANT.owner}</strong>.
              “Friendly owner” comes up in {RESTAURANT.google.topics[0].count} Google reviews, more than any dish.
            </p>
            <figure data-reveal className="!mt-12 border-l-2 border-annatto pl-6">
              <blockquote className="display text-[clamp(2rem,4vw,3rem)] text-char">Best chicken inasal on the island.</blockquote>
              <figcaption className="mt-3 font-serif text-sm italic text-char/60">The words painted around the sign on Kanto’s wall</figcaption>
            </figure>
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative ml-auto aspect-[1003/720] w-full overflow-hidden rounded-[1.75rem] lg:w-[92%]" data-clip>
              <Img name="wall-sign" alt="The round Kanto 10 wall sign reading Best Chicken Inasal on the Island, Original Bacolod Inasal" sizes="(min-width:1024px) 55vw, 100vw" className="h-full w-full" />
            </div>
            <div
              data-parallax="0.25"
              className="relative -mt-24 ml-4 w-[58%] overflow-hidden rounded-[1.25rem] border-[6px] border-cream shadow-[0_30px_80px_-30px_rgba(13,11,9,0.6)] sm:-mt-36 lg:-ml-10 lg:w-[46%]"
            >
              <div data-clip className="aspect-[4/3]">
                <Img name="storefront-night" alt="Kanto 10 storefront at night with a neon sign and a BBQ pig sign" sizes="(min-width:1024px) 30vw, 60vw" className="h-full w-full" />
              </div>
            </div>
            <p data-reveal className="mt-4 ml-4 font-serif text-sm italic text-char/55 lg:-ml-10">Kanto Garapan after dark.</p>
          </div>
        </div>

        <dl className="mt-24 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-char/10 lg:grid-cols-4">
          {STATS.map((s) => (
            <div data-reveal key={s.label} className="bg-cream px-6 py-8 sm:px-8">
              <dt className="eyebrow text-[0.65rem] text-char/55">{s.label}</dt>
              <dd className="display mt-3 text-[clamp(3rem,6vw,4.75rem)] text-char">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h3 data-reveal className="display text-[clamp(2.4rem,5vw,4rem)]">Three years on the corner</h3>
            <div data-reveal className="flex items-center gap-4">
              <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-cream shadow-lg sm:h-28 sm:w-28">
                <Img name="shell-cabinet" alt="A wooden cabinet of seashells inside Kanto Garapan" sizes="112px" className="h-full w-full" />
              </div>
              <p className="max-w-[16rem] font-serif text-sm italic text-char/60">Wood panelling, island photos and a cabinet of shells inside Kanto Garapan.</p>
            </div>
          </div>
          <div className="relative mt-12">
            <div className="absolute left-0 right-0 top-[0.65rem] hidden h-px bg-char/15 lg:block" />
            <div ref={line} className="absolute left-0 right-0 top-[0.65rem] hidden h-px origin-left bg-annatto lg:block" />
            <ol className="grid gap-10 lg:grid-cols-4 lg:gap-8">
              {MILESTONES.map((m, i) => (
                <li data-reveal key={m.when} className="relative border-l border-char/15 pl-6 lg:border-0 lg:pl-0 lg:pt-10">
                  <span className="absolute -left-[5px] top-1 h-[10px] w-[10px] rounded-full bg-annatto ring-4 ring-cream lg:left-0 lg:top-[0.35rem]" />
                  <p className="eyebrow text-annatto">{m.when}</p>
                  <h4 className="mt-3 font-serif text-2xl">{m.title}</h4>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-char/70">{m.body}</p>
                  <span className="display pointer-events-none absolute right-0 top-0 text-6xl text-char/[0.06] lg:top-6" aria-hidden="true">
                    0{i + 1}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
