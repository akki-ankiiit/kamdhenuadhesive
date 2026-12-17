import { gsap, ScrollTrigger, EASE, DURATION, q, registerTrigger, killTriggersWithPrefix, prefersReducedMotion } from './gsapConfig'
import { resizeScroll } from './smoothScroll'

/**
 * Hero/section exit: captured hero state was translate(0%, 50%) with opacity .3
 * while scrolled past => scrubbed yPercent 0->50, opacity 1->0.3.
 */
export function initSectionParallax(root, { prefix = 'section' } = {}) {
  if (prefersReducedMotion() || window.matchMedia('(max-width: 991px)').matches) return () => {}
  const tweens = []
  q(root, '[data-parallax-s-out]').forEach((el, i) => {
    const tween = gsap.to(el, { yPercent: 50, opacity: 0.3, ease: 'none', paused: true })
    registerTrigger(`${prefix}:${i}`, { trigger: el, start: 'bottom bottom', end: 'bottom top', scrub: true, animation: tween })
    tweens.push(tween)
  })
  return () => {
    killTriggersWithPrefix(`${prefix}:`)
    tweens.forEach((t) => t.kill())
  }
}

/** [data-scroll-trigger="refresh"] marker elements: refresh triggers when they enter (lazy content shifts layout). */
export function initRefreshTriggers(root, { prefix = 'refresh' } = {}) {
  q(root, '[data-scroll-trigger="refresh"]').forEach((el, i) => {
    registerTrigger(`${prefix}:${i}`, {
      trigger: el,
      start: 'top bottom',
      onEnter: () => {
        resizeScroll()
        ScrollTrigger.refresh(true)
      },
      once: true,
    })
  })
  const onLoad = () => ScrollTrigger.refresh()
  window.addEventListener('load', onLoad)
  return () => {
    killTriggersWithPrefix(`${prefix}:`)
    window.removeEventListener('load', onLoad)
  }
}

/**
 * Tabs: [data-tab-trigger=name] <-> [data-tab-content=name]. Click swaps .is-active and
 * cross-fades content. Auto-advance / progress line (.tab_line_fill) is NOT evidenced; not implemented.
 */
export function initTabs(root) {
  const cleanups = []
  const ctx = gsap.context(() => {}, root)
  const groups = q(root, '[data-tabs]')
  groups.forEach((group) => {
    const triggers = q(group, '[data-tab-trigger]')
    const contents = q(group, '[data-tab-content]')
    const show = (name) => {
      triggers.forEach((t) => t.classList.toggle('is-active', t.dataset.tabTrigger === name))
      contents.forEach((c) => ctx.add(() => {
        const on = c.dataset.tabContent === name
        c.classList.toggle('is-active', on)
        gsap.killTweensOf(c)
        gsap.set(c, { display: on ? 'block' : 'none', position: on ? 'relative' : 'absolute', autoAlpha: on ? 1 : 0, pointerEvents: on ? 'auto' : 'none' })
        c.setAttribute('aria-hidden', String(!on))
        c.inert = !on
        if (on && !prefersReducedMotion()) gsap.fromTo(c, { opacity: 0 }, { opacity: 1, duration: DURATION.base, ease: EASE.out })
      }))
      ScrollTrigger.refresh(true)
    }
    show(triggers.find((t) => t.classList.contains('is-active'))?.dataset.tabTrigger || triggers[0]?.dataset.tabTrigger)
    triggers.forEach((t) => {
      t.setAttribute('role', 'button'); t.tabIndex = 0
      const h = () => show(t.dataset.tabTrigger)
      const key = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); h() } }
      t.addEventListener('click', h)
      t.addEventListener('keydown', key)
      cleanups.push(() => { t.removeEventListener('click', h); t.removeEventListener('keydown', key) })
    })
  })
  return () => { cleanups.forEach((c) => c()); q(root, '[data-tab-content]').forEach((c) => { c.inert = false }); ctx.revert() }
}

/**
 * Gallery slider: [data-slider="slide"] items stacked, switched with clip-path inset wipe
 * (captured resting state: clip-path: inset(0%)). Returns controller; wire prev/next/drag in the component.
 * Swiper 11 is also loaded on the original; if the component uses Swiper, skip this.
 */
export function createClipSlider(container, { onChange } = {}) {
  const slides = q(container, '[data-slider="slide"]')
  let index = 0
  let busy = false
  slides.forEach((s, i) => gsap.set(s, { clipPath: i === 0 ? 'inset(0%)' : 'inset(0% 0% 0% 100%)', zIndex: i === 0 ? 2 : 1 }))
  const go = (to) => {
    if (busy || !slides.length) return
    const next = (to + slides.length) % slides.length
    if (next === index) return
    const prev = slides[index]
    const cur = slides[next]
    busy = true
    gsap.set(cur, { zIndex: 3, clipPath: 'inset(0% 0% 0% 100%)' })
    gsap.to(cur, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: DURATION.slow,
      ease: EASE.inOut,
      onComplete: () => {
        gsap.set(prev, { zIndex: 1, clipPath: 'inset(0% 0% 0% 100%)' })
        gsap.set(cur, { zIndex: 2 })
        index = next
        busy = false
        onChange?.(index)
      },
    })
  }
  return {
    go,
    next: () => go(index + 1),
    prev: () => go(index - 1),
    get index() {
      return index
    },
    destroy: () => {
      slides.forEach((s) => {
        gsap.killTweensOf(s)
        gsap.set(s, { clearProps: 'clipPath,zIndex' })
      })
    },
  }
}
