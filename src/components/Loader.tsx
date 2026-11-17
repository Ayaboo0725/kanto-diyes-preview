import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/motion'

type Props = { ready: boolean; onDone: () => void }

/**
 * Opening sequence: counts 01 → 10 ("diyes" is Filipino for ten) while the
 * WebGL scene warms up, then the curtain lifts into the hero.
 */
export default function Loader({ ready, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(1)
  const [minDone, setMinDone] = useState(false)
  const [gone, setGone] = useState(false)
  const exiting = useRef(false)
  const reduced = prefersReducedMotion()

  // Count up to 9 on a timer; 10 waits for the scene (or a timeout).
  useEffect(() => {
    const step = reduced ? 40 : 150
    const id = window.setInterval(() => {
      setCount((c) => (c < 9 ? c + 1 : c))
    }, step)
    const min = window.setTimeout(() => setMinDone(true), reduced ? 300 : 1500)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(min)
    }
  }, [reduced])

  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setTimedOut(true), 6000)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (count >= 9 && minDone && (ready || timedOut)) setCount(10)
  }, [count, minDone, ready, timedOut])

  useLayoutEffect(() => {
    if (count !== 10 || exiting.current || !root.current) return
    exiting.current = true
    const el = root.current
    if (reduced) {
      gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: () => (setGone(true), onDone()) })
      return
    }
    const tl = gsap.timeline({ delay: 0.25, onComplete: () => setGone(true) })
    tl.to(el.querySelectorAll('[data-l-up]'), { yPercent: -120, duration: 0.8, ease: 'expo.in', stagger: 0.05 })
      .to(el.querySelector('[data-l-ring]'), { scale: 0, autoAlpha: 0, duration: 0.6, ease: 'expo.in' }, 0)
      .add(() => onDone(), '-=0.15')
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '-=0.2')
  }, [count, onDone, reduced])

  if (gone) return null
  const pct = (count / 10) * 100

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={count < 10 ? 'Loading Kanto Diyes' : 'Loaded'}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-char text-cream"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div className="relative flex items-center justify-center">
        <svg data-l-ring className="absolute h-[min(62vw,340px)] w-[min(62vw,340px)] -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="47" fill="none" stroke="rgb(244 236 220 / 0.08)" strokeWidth="0.6" />
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke="url(#lg)"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeDasharray={295.3}
            strokeDashoffset={295.3 - (295.3 * pct) / 100}
            style={{ transition: 'stroke-dashoffset .35s cubic-bezier(.16,1,.3,1)' }}
          />
          <defs>
            <linearGradient id="lg" x1="0" x2="1">
              <stop offset="0" stopColor="#ffd27a" />
              <stop offset="1" stopColor="#ff5a1f" />
            </linearGradient>
          </defs>
        </svg>
        <div className="overflow-hidden">
          <div data-l-up className="display ember-text text-[clamp(7rem,30vw,13rem)] tabular-nums">
            {String(count).padStart(2, '0')}
          </div>
        </div>
      </div>
      <div className="mt-10 overflow-hidden text-center">
        <p data-l-up className="eyebrow text-bone">Kanto Diyes · Garapan, Saipan</p>
      </div>
      <div className="mt-3 overflow-hidden text-center">
        <p data-l-up className="font-serif text-sm italic text-dust">
          kanto <span className="not-italic text-smoke">/</span> street corner &nbsp;·&nbsp; diyes <span className="not-italic text-smoke">/</span> ten
        </p>
      </div>
    </div>
  )
}
