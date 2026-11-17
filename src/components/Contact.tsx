import { useMemo, useRef, useState, type FormEvent } from 'react'
import { useReveal } from '../lib/useReveal'
import { BRANCHES, RESTAURANT } from '../data/restaurant'

/**
 * Kanto takes reservations by phone and email (no booking system), so this form
 * builds an email to the restaurant's published address. Nothing is stored or
 * sent to a server; the visitor's own mail app opens with the request filled in.
 */
const TIMES = ['11:00 am', '11:30 am', '12:00 pm', '12:30 pm', '1:00 pm', '5:00 pm', '5:30 pm', '6:00 pm', '6:30 pm', '7:00 pm', '7:30 pm', '8:00 pm']

const field =
  'w-full rounded-2xl border border-char/15 bg-rice/80 px-4 py-3.5 text-char placeholder:text-char/35 outline-none transition focus:border-annatto focus:ring-2 focus:ring-annatto/25'

export default function Contact() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const today = useMemo(() => {
    const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Saipan' }).format(new Date())
    return d // YYYY-MM-DD
  }, [])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim().slice(0, 500)
    const errs: Record<string, string> = {}
    if (!v('name')) errs.name = 'Please add your name.'
    if (!v('date')) errs.date = 'Pick a date.'
    const size = Number(v('party'))
    if (!size || size < 1 || size > 60) errs.party = 'Party size between 1 and 60.'
    if (!v('phone')) errs.phone = 'A phone number helps Kanto confirm.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus()
      return
    }
    const branch = BRANCHES.find((b) => b.id === v('branch')) ?? BRANCHES[0]
    const subject = `Table request · ${branch.name} · ${v('date')} ${v('time')} · ${size} ${size === 1 ? 'guest' : 'guests'}`
    const body = [
      `Hi Kanto!`,
      ``,
      `I'd like to request a table:`,
      `Branch: ${branch.name} (${branch.short})`,
      `Date: ${v('date')}`,
      `Time: ${v('time')}`,
      `Party size: ${size}`,
      `Name: ${v('name')}`,
      `Phone: ${v('phone')}`,
      v('notes') ? `Notes: ${v('notes')}` : '',
      ``,
      `Thank you!`,
    ]
      .filter((l) => l !== '')
      .join('\n')
    window.location.href = `mailto:${RESTAURANT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="paper relative overflow-hidden py-28 sm:py-36">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-annatto">
            <span className="h-px w-10 bg-annatto" /> Reservations &amp; contact
          </p>
          <h2 id="contact-title" className="display text-[clamp(3.4rem,8vw,7rem)]">
            <span data-split className="block">Save us</span>
            <span data-split className="block font-serif text-[0.75em] font-normal normal-case italic tracking-normal text-annatto">a seat</span>
          </h2>
          <p data-reveal className="mt-8 max-w-md text-lg leading-relaxed text-char/75">
            Both Kantos take reservations for small and large groups. Calling is quickest, especially for tonight. For later dates, send a request and the team will confirm.
          </p>

          <ul className="mt-10 space-y-3">
            {BRANCHES.map((b) => (
              <li data-reveal key={b.id}>
                <a href={b.phoneHref} className="group flex items-center justify-between rounded-2xl border border-char/12 bg-rice/60 px-5 py-4 transition-colors hover:border-char hover:bg-char hover:text-cream">
                  <span>
                    <span className="block font-semibold">{b.name}</span>
                    <span className="text-sm opacity-60">{b.short}</span>
                  </span>
                  <span className="display text-2xl">{b.phone}</span>
                </a>
              </li>
            ))}
            <li data-reveal className="grid gap-3 sm:grid-cols-2">
              <a href={`mailto:${RESTAURANT.email}`} className="rounded-2xl border border-char/12 bg-rice/60 px-5 py-4 transition-colors hover:border-char hover:bg-char hover:text-cream">
                <span className="block text-sm opacity-60">Email</span>
                <span className="font-semibold break-all">{RESTAURANT.email}</span>
              </a>
              <a href={RESTAURANT.facebook} target="_blank" rel="noreferrer" className="rounded-2xl border border-char/12 bg-rice/60 px-5 py-4 transition-colors hover:border-char hover:bg-char hover:text-cream">
                <span className="block text-sm opacity-60">Facebook</span>
                <span className="font-semibold">{RESTAURANT.facebookHandle}</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <form
            data-reveal
            noValidate
            onSubmit={onSubmit}
            aria-describedby="form-note"
            className="relative rounded-[2rem] bg-cream p-6 shadow-[0_40px_100px_-40px_rgba(13,11,9,0.45)] ring-1 ring-char/10 sm:p-10"
          >
            <h3 className="font-serif text-3xl">Request a table</h3>
            <p id="form-note" className="mt-2 text-sm text-char/60">
              Opens your email app with the details filled in, addressed to {RESTAURANT.email}. Your table is confirmed when Kanto replies.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 text-sm font-semibold">Branch</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {BRANCHES.map((b, i) => (
                    <label key={b.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-char/15 bg-rice/80 px-4 py-3.5 has-[:checked]:border-annatto has-[:checked]:bg-annatto/10">
                      <input type="radio" name="branch" value={b.id} defaultChecked={i === 0} className="accent-[var(--color-annatto)]" />
                      <span>
                        <span className="block font-semibold">{b.name}</span>
                        <span className="text-xs text-char/60">{b.short}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Name</span>
                <input name="name" autoComplete="name" className={field} placeholder="Your name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
                {errors.name && <span id="e-name" className="mt-1.5 block text-xs font-semibold text-chili">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Phone</span>
                <input name="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} placeholder="(670) 000-0000" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} />
                {errors.phone && <span id="e-phone" className="mt-1.5 block text-xs font-semibold text-chili">{errors.phone}</span>}
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Date</span>
                <input name="date" type="date" min={today} className={field} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'e-date' : undefined} />
                {errors.date && <span id="e-date" className="mt-1.5 block text-xs font-semibold text-chili">{errors.date}</span>}
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Time</span>
                  <select name="time" className={field} defaultValue="6:00 pm">
                    <optgroup label="Lunch">
                      {TIMES.slice(0, 5).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Dinner">
                      {TIMES.slice(5).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </optgroup>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Guests</span>
                  <input name="party" type="number" min={1} max={60} defaultValue={2} className={field} aria-invalid={!!errors.party} aria-describedby={errors.party ? 'e-party' : undefined} />
                </label>
              </div>
              {errors.party && <span id="e-party" className="-mt-3 block text-xs font-semibold text-chili sm:col-span-2">{errors.party}</span>}
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold">
                  Notes <span className="font-normal text-char/50">(optional)</span>
                </span>
                <textarea name="notes" rows={3} maxLength={500} className={field} placeholder="Birthday, high chair, big group order…" />
              </label>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-dark">
                Send request by email
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2l6 6-6 6" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
              </button>
              <a href={BRANCHES[0].phoneHref} className="text-sm font-semibold text-annatto link-underline">
                or call {BRANCHES[0].phone}
              </a>
            </div>
            <p role="status" aria-live="polite" className="mt-4 min-h-5 text-sm text-leaf">
              {sent && 'Your email app should be open with the request. Hit send there, and if nothing opened, call the restaurant instead.'}
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}
