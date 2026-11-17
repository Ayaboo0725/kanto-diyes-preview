import { useRef } from 'react'
import { useReveal } from '../lib/useReveal'
import { slotsLabel, useOpenState } from '../lib/hours'
import { BRANCHES, RESTAURANT, type Branch } from '../data/restaurant'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function BranchCard({ b, index }: { b: Branch; index: number }) {
  const status = useOpenState(b.hours)
  const today = new Intl.DateTimeFormat('en-US', { timeZone: 'Pacific/Saipan', weekday: 'long' }).format(new Date())
  return (
    <article data-reveal data-delay={index * 0.1} className="flex flex-col rounded-[1.75rem] border border-cream/10 bg-soot p-7 sm:p-9">
      <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:justify-between">
        <div>
          <p className="eyebrow text-[0.65rem] text-flame">
            0{index + 1} · since {b.since}
          </p>
          <h3 className="display mt-3 text-[clamp(2.6rem,5vw,3.6rem)]">{b.name}</h3>
          <p className="font-serif italic text-bone">{b.short}</p>
        </div>
        <span className={`mt-1 inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status.open ? 'bg-[#7ddc6a]/15 text-[#a6ec98]' : 'bg-ember/15 text-flame'}`}>
          <span className={`live-dot ${status.open ? 'bg-[#7ddc6a]' : 'bg-ember'}`} aria-hidden="true" />
          {status.label}
        </span>
      </div>

      <address className="mt-8 not-italic leading-relaxed text-cream">
        {b.address.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
        <span className="mt-1 block text-sm text-bone/70">{b.landmark}</span>
      </address>

      <details className="group mt-6 rounded-2xl border border-cream/10 open:bg-char/40">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm">
          <span>
            <span className="font-semibold text-cream">Open daily</span> <span className="text-bone">{slotsLabel(b.hours)}</span>
          </span>
          <span aria-hidden="true" className="text-flame transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <table className="w-full px-5 text-sm">
          <caption className="sr-only">Opening hours for {b.name}</caption>
          <tbody>
            {DAYS.map((d) => (
              <tr key={d} className={d === today ? 'text-flame' : 'text-bone'}>
                <th scope="row" className="px-5 py-1.5 text-left font-medium">
                  {d}
                  {d === today && <span className="ml-2 text-[0.65rem] uppercase tracking-widest">today</span>}
                </th>
                <td className="px-5 py-1.5 text-right">{slotsLabel(b.hours)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {b.hoursNote && <p className="px-5 pb-4 pt-2 text-xs text-bone/60">{b.hoursNote}</p>}
      </details>

      <div className="mt-auto flex flex-wrap gap-3 pt-8">
        <a href={b.phoneHref} className="btn btn-ember">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
          </svg>
          Call {b.phone}
        </a>
        <a href={b.directionsUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">
          Directions
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
        </a>
      </div>
    </article>
  )
}

export default function Locations() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)
  const g = BRANCHES[0]
  return (
    <section ref={root} id="locations" aria-labelledby="loc-title" className="relative bg-char pb-28 pt-10 text-cream sm:pb-36">
      <div className="container-x">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-flame">
              <span className="h-px w-10 bg-flame" /> Locations
            </p>
            <h2 id="loc-title" className="display text-[clamp(3.6rem,10vw,9rem)]">
              <span data-split className="block">Find the</span>
              <span data-split className="block text-outline text-flame">corner</span>
            </h2>
          </div>
          <ul data-reveal className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end" aria-label="Services">
            {RESTAURANT.services.map((s) => (
              <li key={s} className="rounded-full border border-cream/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-bone">
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-2">
          {BRANCHES.map((b, i) => (
            <BranchCard key={b.id} b={b} index={i} />
          ))}
        </div>

        <div data-reveal className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-cream/10">
          <iframe
            title="Map of Kanto Diyes on Flores Rosa Street, Garapan, Saipan"
            src={g.embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[420px] w-full [filter:grayscale(1)_invert(0.92)_contrast(0.9)_brightness(0.95)] sm:h-[480px]"
          />
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(13,11,9,0.85)]" />
          <a
            href={g.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-char/85 px-5 py-4 text-sm backdrop-blur-md hover:bg-char"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ember text-char" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
            </span>
            <span>
              <span className="block font-semibold text-cream">Kanto Garapan on Google Maps</span>
              <span className="text-bone/70">Flores Rosa St · behind Dollar Days</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}
