import { gsap, EASE, prefersReducedMotion, ScrollTrigger } from './gsapConfig'
import { lockScroll, scrollToTop } from './smoothScroll'

let current
let unlock
let settle

export function cancelTransition() {
  current?.kill(); current = null
  unlock?.(); unlock = null
  settle?.(false); settle = null
}

export function leave({ container } = {}) {
  cancelTransition()
  if (!container || prefersReducedMotion()) return Promise.resolve(true)
  unlock = lockScroll()
  return new Promise((resolve) => {
    settle = resolve
    current = gsap.to(container, {
      scale: 0.98, opacity: 0, duration: 0.2, ease: EASE.inOut,
      onComplete: () => { settle = null; resolve(true) },
    })
  })
}

export function enter({ container, resetScroll = true } = {}) {
  cancelTransition()
  if (resetScroll) scrollToTop(true)
  if (container) gsap.set(container, { clearProps: 'transform,opacity' })
  ScrollTrigger.refresh()
  return Promise.resolve()
}
