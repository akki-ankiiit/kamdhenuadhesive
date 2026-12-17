import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsapConfig'

let lenis = null
let tickerFn = null
let refs = 0
const locks = new Set()
let overflow = ''

// Lenis 1.3.21 on every route. Wheel samples decay ~0.55 per 100ms => lerp 0.1.
const OPTIONS = {
  lerp: 0.1,
  smoothWheel: true,
  syncTouch: false,
  anchors: true,
  prevent: (node) => node.hasAttribute?.('data-lenis-scroll') || node.hasAttribute?.('data-lenis-prevent'),
}

export const getLenis = () => lenis

export function initSmoothScroll() {
  if (prefersReducedMotion()) return () => {}
  refs++
  if (!lenis) {
    lenis = new Lenis(OPTIONS)
    lenis.on('scroll', ScrollTrigger.update)
    tickerFn = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tickerFn)
    gsap.ticker.lagSmoothing(0)
    if (locks.size) lenis.stop()
  }
  let disposed = false
  return () => {
    if (disposed) return
    disposed = true
    if (--refs > 0) return
    gsap.ticker.remove(tickerFn)
    gsap.ticker.lagSmoothing(500, 33)
    lenis?.destroy()
    lenis = null
    tickerFn = null
  }
}

export const stopScroll = () => lenis?.stop()
export const startScroll = () => lenis?.start()

/** Independent owners cannot accidentally unlock another modal/route transition. */
export function lockScroll() {
  const token = Symbol('scroll-lock')
  if (!locks.size) overflow = document.documentElement.style.overflow
  locks.add(token)
  document.documentElement.style.overflow = 'hidden'
  stopScroll()
  return () => {
    if (!locks.delete(token) || locks.size) return
    document.documentElement.style.overflow = overflow
    startScroll()
  }
}

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo(0, 0)
}

export function scrollTo(target, opts = {}) {
  if (typeof target === 'string') target = document.querySelector(target)
  if (target == null) return
  if (lenis) lenis.scrollTo(target, { duration: 1.2, ...opts })
  else if (typeof target === 'number') window.scrollTo(0, target)
  else target?.scrollIntoView?.()
}

export const resizeScroll = () => lenis?.resize()
