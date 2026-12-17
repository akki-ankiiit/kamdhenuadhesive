import { gsap, prefersReducedMotion } from './gsapConfig'
import { initTextReveals, initHoverText } from './textAnimations'
import { initSlideReveals, initParallax } from './imageAnimations'
import { initSectionParallax, initRefreshTriggers } from './scrollAnimations'
import { initHeaderHide, initHeaderTheme, initMenuModal } from './navigationAnimations'

export * from './gsapConfig'
export * from './smoothScroll'
export * from './pageTransitions'

/** Mount the preloader/header/hero motion under `root`. Returns a cleanup. */
export function initPageMotion(root) {
  const media = gsap.matchMedia()
  media.add({
    desktop: '(min-width: 992px)', mobile: '(max-width: 991px)',
    reduced: '(prefers-reduced-motion: reduce)', fine: '(hover: hover) and (pointer: fine)',
  }, () => {
    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll('[data-marquee-css="track"]'), { animation: 'none' })
    }
    const mods = [initTextReveals, initHoverText, initSlideReveals, initParallax, initSectionParallax,
      initRefreshTriggers, initHeaderHide, initHeaderTheme, initMenuModal]
    const cleanups = mods.map((init) => init(root))
    return () => cleanups.reverse().forEach((cleanup) => cleanup?.())
  }, root)
  return () => media.revert()
}

export { prefersReducedMotion }
