import { CustomEase } from 'gsap/CustomEase'
import { gsap, EASE, DURATION, prefersReducedMotion } from './gsapConfig'

const easeIn = CustomEase.create('contactLetterIn', '0.5, 0, 0.75, 0')

/** Source CallModal choreography only; stays inside the existing page GSAP context. */
export function animateContactLetter(modal, opening, onComplete) {
  const card = modal.querySelector('[data-contact-letter-card]')
  const backdrop = modal.querySelector('[data-modal-over]')
  const reduced = prefersReducedMotion()
  const duration = reduced ? 0 : opening ? DURATION.slow : DURATION.base
  gsap.set(modal, { display: 'block', opacity: 1, pointerEvents: opening ? 'auto' : 'none' })
  gsap.set(card, { transformPerspective: 1000 })
  modal.dataset.letterState = opening ? 'opening' : 'closing'
  const timeline = gsap.timeline({
    onComplete: () => {
      modal.dataset.letterState = opening ? 'open' : 'closed'
      if (!opening) gsap.set(modal, { clearProps: 'display,opacity,pointerEvents' })
      onComplete?.()
    },
  })
  if (opening) {
    timeline.fromTo(card,
      { scale: reduced ? 1 : 0, rotationX: reduced ? 0 : -90, yPercent: reduced ? 0 : -100, rotation: reduced ? 0 : -25 },
      { scale: 1, rotationX: 0, yPercent: 0, rotation: 0, duration, ease: EASE.out }, 0)
      .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration, ease: EASE.out }, 0)
  } else {
    timeline.to(card, { scale: 1, rotationX: reduced ? 0 : 90, yPercent: reduced ? 0 : 200, rotation: reduced ? 0 : 25, duration, ease: easeIn }, 0)
      .to(backdrop, { opacity: 0, duration, ease: easeIn }, 0)
  }
  return timeline
}
