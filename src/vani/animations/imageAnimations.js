import { gsap, EASE, DURATION, q, registerTrigger, killTriggersWithPrefix, prefersReducedMotion } from './gsapConfig'

/**
 * [data-scroll-reveal="slide"]: clip-path inset reveal (original rests at inset(0%)),
 * inner .img-w settles from a small offset.
 */
export function initSlideReveals(root, { prefix = 'slide' } = {}) {
  if (prefersReducedMotion()) return () => {}
  const tweens = []
  q(root, '[data-scroll-reveal="slide"]').forEach((el, i) => {
    const inner = el.querySelector('.img-w')
    const tl = gsap.timeline({ paused: true })
    gsap.set(el, { visibility: 'visible', clipPath: 'inset(0% 0% 100% 0%)' })
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: DURATION.slow, ease: EASE.inOut })
    if (inner) {
      gsap.set(inner, { yPercent: 10 })
      tl.to(inner, { yPercent: 0, duration: DURATION.slow, ease: EASE.out }, 0)
    }
    registerTrigger(`${prefix}:${i}`, { trigger: el, start: 'top 90%', once: true, onEnter: () => tl.play() })
    tweens.push(tl)
  })
  return () => {
    killTriggersWithPrefix(`${prefix}:`)
    tweens.forEach((t) => t.kill())
  }
}

/**
 * Parallax. Evidence from captured state:
 *   [data-parallax="w"]  wrapper (overflow hidden)
 *   [data-parallax="img"] / img[data-parallax-img-in/out] / video: translate(0%, 15%) at rest-offscreen
 * in  = element enters from below: yPercent 15 -> 0
 * out = element leaves: 0 -> -15   (sign for `out` is inferred)
 */
export function initParallax(root, { prefix = 'parallax', amount = 15 } = {}) {
  if (prefersReducedMotion() || window.matchMedia('(max-width: 991px)').matches) return () => {}
  const tweens = []
  q(root, '[data-parallax="w"]').forEach((wrap, i) => {
    const target = wrap.querySelector('[data-parallax="img"],[data-parallax-img-in],[data-parallax-img-out]')
    if (!target) return
    if (target.closest('[data-mob="off"]') && window.innerWidth < 992) return
    // Existing portrait project images provide 25% overscan. Other media get a
    // smaller travel and matching overscan, so no background edge is exposed.
    const oversized = target.classList.contains('img-p-s')
    const travel = oversized ? Math.min(amount, 9) : 6
    const hasIn = target.hasAttribute('data-parallax-img-in')
    const hasOut = target.hasAttribute('data-parallax-img-out')
    const from = hasIn || !hasOut ? travel : 0
    const to = hasOut || !hasIn ? -travel : 0
    const tween = gsap.fromTo(
      target,
      { yPercent: from, ...(oversized ? {} : { scale: 1.15 }) },
      {
        yPercent: to,
        ease: 'none',
      },
    )
    tween.pause(0)
    registerTrigger(`${prefix}:${i}`, {
      trigger: wrap,
      start: from ? 'top bottom' : 'top top',
      end: to ? 'bottom top' : 'center center',
      scrub: true,
      animation: tween,
    })
    tweens.push(tween)
  })
  return () => {
    killTriggersWithPrefix(`${prefix}:`)
    tweens.forEach((t) => t.kill())
  }
}
