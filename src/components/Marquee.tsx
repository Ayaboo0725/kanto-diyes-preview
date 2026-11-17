import { useEffect, useRef } from 'react'
import { gsap, onScrollVelocity, prefersReducedMotion } from '../lib/motion'

const DISHES = ['Chicken Inasal', 'Pork Rib BBQ', 'LA Short Ribs', 'Grilled Prawns', 'Sugba na Lukos', 'Pork Belly Inasal', 'La Paz Batchoy', 'Halo-Halo']

function Row({ dir, className, itemClass }: { dir: 1 | -1; className: string; itemClass: string }) {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = track.current
    if (!el || prefersReducedMotion()) return
    let x = 0
    let boost = 0
    const off = onScrollVelocity((v) => (boost = Math.min(Math.abs(v) * 0.6, 14)))
    const tick = (_t: number, dt: number) => {
      const half = el.scrollWidth / 2
      x -= dir * (0.045 * dt + boost * 0.4)
      boost *= 0.92
      if (x <= -half) x += half
      if (x > 0) x -= half
      el.style.transform = `translate3d(${x}px,0,0)`
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      off()
    }
  }, [dir])
  const items = [...DISHES, ...DISHES]
  return (
    <div className={className}>
      <div ref={track} className="marquee-track">
        {items.map((d, i) => (
          <span key={i} className={`flex shrink-0 items-center ${itemClass}`}>
            {d}
            <svg className="mx-6 h-5 w-5 shrink-0 sm:mx-10 sm:h-7 sm:w-7" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M12 2c1.2 3.6 4.8 5.2 4.8 9.6A4.8 4.8 0 0 1 12 16.4a4.8 4.8 0 0 1-4.8-4.8c0-2 1-3.3 2-4.4.2 1.6 1 2.6 2 3 0-2.8.4-5.6.8-8.2zM6 18.5h12V21H6z" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Marquee() {
  return (
    <div aria-label="Dishes from the grill" role="marquee" className="relative z-10 -my-6 overflow-hidden py-10">
      <Row
        dir={1}
        className="relative -rotate-2 bg-ember py-4 text-char shadow-[0_20px_60px_-20px_rgba(255,106,43,0.6)] sm:py-5"
        itemClass="display text-[clamp(2rem,5.5vw,4.25rem)]"
      />
      <Row dir={-1} className="relative -mt-3 rotate-1 border-y border-cream/10 bg-soot py-3 text-cream/70" itemClass="font-serif text-[clamp(1.25rem,2.6vw,2rem)] italic" />
    </div>
  )
}
