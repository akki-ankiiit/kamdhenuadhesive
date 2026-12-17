import { gsap, ScrollTrigger, EASE, DURATION, q, prefersReducedMotion } from './gsapConfig'
import { animateContactLetter } from './contactLetterMotion'

/** Verified -200% travel; accumulate scroll distance instead of binary direction toggles. */
export function initHeaderHide(root) {
  const header = root.querySelector('[data-header]')
  if (!header || prefersReducedMotion()) return () => {}
  let last = window.scrollY
  let travel = 0
  let height = header.offsetHeight
  const ctx = gsap.context(() => {}, root)
  const move = gsap.quickTo(header, 'yPercent', { duration: 0.4, ease: EASE.out })
  const st = ScrollTrigger.create({
    start: 0, end: 'max',
    onRefresh: () => { height = header.offsetHeight },
    onUpdate: (self) => {
      const y = self.scroll()
      travel = root.querySelector('.modal.menu.show') ? 0 : Math.max(0, Math.min(height * 2, travel + y - last))
      if (y < height) travel = 0
      last = y
      move(height ? -travel / height * 100 : 0)
    },
  })
  return () => { st.kill(); move.tween.kill(); ctx.revert(); gsap.set(header, { clearProps: 'transform' }) }
}

/** Theme follows the section under the header; an open menu temporarily switches it to dark. */
export function initHeaderTheme(root) {
  const header = root.querySelector('[data-header]')
  if (!header) return () => {}
  const original = header.className
  const menu = root.querySelector('[data-modal-menu]')
  // The hero moves inside a clipped wrapper. Its wrapper, not its translated
  // video, marks the visible boundary. Other dark sections can resize lazily.
  const surfaces = q(root, 'section[data-bg="color"],section[data-bg="dark"],footer[data-bg="dark"]').map((el) => ({
    bounds: el.closest('.s-w') ?? el,
    theme: el.dataset.bg,
  }))
  const apply = () => {
    const center = header.offsetHeight / 2
    const section = surfaces.find(({ bounds }) => {
      const { top, bottom } = bounds.getBoundingClientRect()
      return top <= center && center < bottom
    })
    const theme = menu?.classList.contains('show') ? 'dark' : section?.theme ?? 'light'
    if (header.classList.contains(`theme_on-${theme}`)) return
    header.classList.remove('theme_on-light', 'theme_on-color', 'theme_on-dark')
    header.classList.add(`theme_on-${theme}`)
  }
  window.addEventListener('scroll', apply, { passive: true })
  const resize = new ResizeObserver(apply)
  resize.observe(root)
  resize.observe(header)
  surfaces.forEach(({ bounds }) => resize.observe(bounds))
  const observer = new MutationObserver(apply)
  if (menu) observer.observe(menu, { attributes: true, attributeFilter: ['class'] })
  apply()
  return () => {
    window.removeEventListener('scroll', apply)
    resize.disconnect()
    observer.disconnect()
    header.className = original
  }
}

/** Observe React's show class. React remains the only owner of menu/CTA open state. */
export function initMenuModal(root) {
  const disposers = []
  q(root, '[data-modal-menu],[data-modal-cta]').forEach((modal) => {
    const ctx = gsap.context(() => {}, modal)
    let animation
    let previousFocus
    let open = modal.classList.contains('show')
    const letter = modal.hasAttribute('data-contact-letter')
    modal.setAttribute('role', 'dialog')
    modal.setAttribute('aria-modal', 'true')
    modal.setAttribute('aria-label', modal.hasAttribute('data-modal-menu') ? 'Navigation' : letter ? 'Contact letter' : 'Contact form')
    modal.setAttribute('aria-hidden', String(!open))
    const update = () => {
      const next = modal.classList.contains('show')
      if (next === open) return
      open = next
      animation?.kill()
      modal.setAttribute('aria-hidden', String(!open))
      modal.inert = !open
      const button = root.querySelector('[data-modal-menu-btn]')
      if (modal.hasAttribute('data-modal-menu')) button?.setAttribute('aria-expanded', String(open))
      ctx.add(() => {
        if (letter) {
          if (open) previousFocus = document.activeElement
          else if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
          animation = animateContactLetter(modal, open, () => {
            if (open) (modal.querySelector('input') ?? modal.querySelector('button'))?.focus({ preventScroll: true })
          })
          return
        }
        if (open) {
          previousFocus = document.activeElement
          gsap.set(modal, { display: 'block', pointerEvents: 'auto' })
          animation = gsap.fromTo(modal, { opacity: 0 }, {
            opacity: 1, duration: prefersReducedMotion() ? 0 : DURATION.base,
            delay: prefersReducedMotion() ? 0 : 0.1, ease: EASE.out,
            onComplete: () => modal.querySelector('a,input,button')?.focus({ preventScroll: true }),
          })
        } else {
          if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
          animation = gsap.to(modal, {
            opacity: 0, pointerEvents: 'none', duration: prefersReducedMotion() ? 0 : DURATION.base,
            ease: 'power3.in', onComplete: () => gsap.set(modal, { clearProps: 'display,opacity,pointerEvents' }),
          })
        }
      })
    }
    const key = (event) => {
      if (!open || event.key !== 'Tab') return
      const items = q(modal, 'a[href],button,input,select,textarea,[tabindex="0"]').filter((el) => el.getClientRects().length && !el.disabled && el.tabIndex >= 0)
      const first = items[0], last = items.at(-1)
      if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { event.preventDefault(); first?.focus() }
    }
    const observer = new MutationObserver(update)
    observer.observe(modal, { attributes: true, attributeFilter: ['class'] })
    document.addEventListener('keydown', key)
    disposers.push(() => { observer.disconnect(); document.removeEventListener('keydown', key); animation?.kill(); ctx.revert(); modal.inert = false })
  })
  return () => disposers.forEach((fn) => fn())
}
