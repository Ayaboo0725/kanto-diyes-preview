import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)
// dev-only handle for automated visual checks
if (import.meta.env.DEV) Object.assign(window, { __gsap: gsap, __ST: ScrollTrigger })

export { gsap, ScrollTrigger, SplitText }

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

let lenis: Lenis | null = null
const velocityListeners = new Set<(v: number) => void>()

export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
  lenis.on('scroll', (e: Lenis) => {
    ScrollTrigger.update()
    velocityListeners.forEach((fn) => fn(e.velocity))
  })
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function onScrollVelocity(fn: (v: number) => void) {
  velocityListeners.add(fn)
  return () => velocityListeners.delete(fn)
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

/** Smooth-scroll to a hash target (falls back to native). */
export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (!el && target !== '#top') return
  if (lenis) {
    lenis.scrollTo(target === '#top' ? 0 : (el as HTMLElement), { offset, duration: 1.4, force: true })
  } else {
    const y = target === '#top' ? 0 : (el as HTMLElement).getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}
