import { useEffect, useRef, useState } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'

/** Small ember dot + trailing ring; grows into a "View" disc over gallery photos. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion())

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    const d = dot.current
    const r = ring.current
    const dx = gsap.quickTo(d, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(d, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(r, 'x', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(r, 'y', { duration: 0.5, ease: 'power3' })
    let state = ''
    const move = (e: PointerEvent) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const t = e.target as HTMLElement
      const next = t.closest('[data-cursor="view"]') ? 'view' : t.closest('a,button,[role="tab"],summary,label,input,select,textarea') ? 'link' : ''
      if (next !== state) {
        state = next
        r.dataset.state = next
        gsap.to(r, { scale: next === 'view' ? 2.4 : next === 'link' ? 1.5 : 1, duration: 0.5, ease: 'expo.out' })
        gsap.to(d, { scale: next ? 0 : 1, duration: 0.3 })
      }
    }
    const leave = () => gsap.to([d, r], { autoAlpha: 0, duration: 0.3 })
    const enter = () => gsap.to([d, r], { autoAlpha: 1, duration: 0.3 })
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    document.documentElement.addEventListener('pointerenter', enter)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.removeEventListener('pointerenter', enter)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[95] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-ember" />
      <div
        ref={ring}
        aria-hidden="true"
        data-state=""
        className="group pointer-events-none fixed left-0 top-0 z-[95] -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full border border-ember/60 mix-blend-normal transition-colors duration-300 data-[state=view]:border-transparent data-[state=view]:bg-ember"
      >
        <span className="text-[0.32rem] font-bold uppercase tracking-[0.2em] text-char opacity-0 transition-opacity group-data-[state=view]:opacity-100">View</span>
      </div>
    </>
  )
}
