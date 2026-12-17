import { gsap, SplitText, ScrollTrigger, EASE, DURATION, q, prefersReducedMotion } from './gsapConfig'

/** SplitText owns only temporary wrappers; autoSplit rebinds the tween after font/width changes. */
export function initTextReveals(root) {
  const splits = []
  const ctx = gsap.context(() => {}, root)
  let disposed = false
  const elements = q(root, '[data-scroll-reveal]').filter((el) => !el.closest('[data-preloader]'))
  const setup = () => ctx.add(() => {
    if (disposed) return
    elements.forEach((el) => {
      const type = el.dataset.scrollReveal
      gsap.set(el, { visibility: 'visible' })
      if (prefersReducedMotion()) return
      // Never split a whole interactive link: autoSplit would restore its saved
      // markup and remove the independently managed rolling-hover clone.
      if ((type === 'h' || type === 'p') && el.textContent.trim() && !el.matches('a,button')) {
        // SplitText drops <br>; the original keeps it between block masks, which renders as one blank line.
        const breakEnds = [...el.querySelectorAll('br')].map((br) => br.previousSibling?.textContent.trim().split(/\s+/).pop()).filter(Boolean)
        splits.push(SplitText.create(el, {
          type: type === 'h' ? 'lines,words' : 'lines',
          linesClass: 'split-line', wordsClass: 'split-word', mask: 'lines', tag: 'span',
          aria: 'auto', autoSplit: true,
          onSplit: (split) => {
            let from = 0
            breakEnds.forEach((word) => {
              const at = split.lines.findIndex((line, i) => i >= from && line.textContent.trim().endsWith(word))
              if (at < 0) return
              from = at + 1
              split.lines[at].parentElement.style.marginBottom = getComputedStyle(el).lineHeight
            })
            return gsap.fromTo(type === 'h' ? split.words : split.lines,
            { yPercent: 150 }, {
              yPercent: 0, duration: type === 'h' ? DURATION.slow : DURATION.base,
              ease: EASE.out, stagger: type === 'h' ? 0.08 : 0.06,
              scrollTrigger: { trigger: el, start: 'top 92%', once: true },
              // The entrance needs a mask; settled type must not remain cropped
              // to a line box (especially serif descenders and rounded capitals).
              onComplete: () => split.lines.forEach((line) => {
                if (line.parentElement) line.parentElement.style.overflow = 'visible'
              }),
            })
          },
        }))
      } else if (type === 'ctn' || type === 'card' || type === 'carousel' || el.matches('a,button')) {
        gsap.fromTo(el, { y: 16, opacity: 0 }, {
          y: 0, opacity: 1, duration: DURATION.base, ease: EASE.out,
          scrollTrigger: { trigger: el, start: 'top 94%', once: true },
        })
      }
    })
    ScrollTrigger.refresh()
  })
  // Do not leave headings hidden while waiting for a slow font response.
  ctx.add(() => gsap.set(q(root, '[data-prevent-flicker]'), { visibility: 'visible' }))
  if (document.fonts?.ready) document.fonts.ready.then(setup)
  else setup()
  return () => {
    disposed = true
    splits.forEach((split) => split.revert())
    ctx.revert()
  }
}

/** A second label rolls in as the first leaves; never roll the sole copy out of view. */
export function initHoverText(root) {
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  const cleanups = []
  const ctx = gsap.context(() => {
    q(root, '.nav-item').forEach((item) => {
      const label = item.querySelector('.nav-item_label_text')
      if (!label) return
      const clone = label.cloneNode(true)
      clone.classList.add('is-2')
      clone.setAttribute('aria-hidden', 'true')
      clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
      label.parentElement.appendChild(clone)
      gsap.set(label.parentElement, { overflow: 'clip' })
      gsap.set(clone, { yPercent: 110 })
      const tl = gsap.timeline({ paused: true, defaults: { duration: DURATION.fast, ease: EASE.out } })
        .to(label, { yPercent: -110 }, 0).to(clone, { yPercent: 0 }, 0)
      const trigger = item.closest('[hover-nav-item-trigger]') || item
      const enter = () => tl.play()
      const leave = () => tl.reverse()
      trigger.addEventListener('pointerenter', enter)
      trigger.addEventListener('pointerleave', leave)
      trigger.addEventListener('focusin', enter)
      trigger.addEventListener('focusout', leave)
      cleanups.push(() => {
        trigger.removeEventListener('pointerenter', enter)
        trigger.removeEventListener('pointerleave', leave)
        trigger.removeEventListener('focusin', enter)
        trigger.removeEventListener('focusout', leave)
        clone.remove()
      })
    })
  }, root)
  return () => { cleanups.forEach((fn) => fn()); ctx.revert() }
}
