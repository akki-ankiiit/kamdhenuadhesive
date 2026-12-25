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

// Counter keyframes [seconds after the counter starts, percent], measured on the original (desktop 1440).
const COUNT = [[0, 0], [0.03, 3], [0.28, 22], [0.53, 37], [0.78, 46], [1.03, 52], [1.28, 55], [1.53, 58], [1.78, 67], [2.03, 79], [2.29, 88], [2.56, 96], [2.81, 99], [3.06, 100]]

/** Keep the loader mark above the expanding hero until it matches the header. */
export function runPreloader({ preloader, percentEl, onComplete, onPreview, waitFor }) {
  const ctx = gsap.context(() => {}, preloader)
  const video = preloader.querySelector('.new-preloader_img video')
  const main = document.querySelector('main[data-barba="container"]')
  const heroVideo = main?.querySelector('#hero video')
  let disposed = false
  let floatingMark
  const release = lockScroll()
  const loader = preloader.querySelector('.new-preloader_loader')
  const state = { value: 0 }
  let available = 0
  const update = () => {
    const percent = Math.min(available, Math.round(state.value))
    if (percentEl) percentEl.textContent = `${String(percent).padStart(2, '0')}%`
    loader.style.setProperty('--progress', percent / 100)
  }
  const finish = () => {
    if (disposed) return
    floatingMark?.remove()
    gsap.set(preloader, { display: 'none' })
    release(); onComplete?.()
  }
  ctx.add(() => {
    const $ = (sel) => preloader.querySelector(sel)
    const words = [1, 2, 3, 4].map((n) => $(`.new-preloader_title_w${n}`))
    const logo = $('[data-preloader-logo]'), box = $('.new-preloader_img')
    gsap.set(preloader, { display: 'block', opacity: 1 })
    gsap.set(preloader.querySelectorAll('[data-prevent-flicker]'), { visibility: 'visible' })
    if (prefersReducedMotion()) {
      state.value = 100
      waitFor().then(finish)
      return
    }
    const rect = (el) => el?.getBoundingClientRect()
    const p1 = rect($('.new-preloader_title-p1')), logoP1 = rect($('.new-preloader_logo_p1')), logoP2 = rect($('.new-preloader_logo_p2'))
    const own = words.map(rect), logoOwn = rect(logo)
    const mobile = window.matchMedia('(max-width: 991px)').matches
    let dy, tx, startX, startY
    if (mobile) {
      // Narrow screens: the words settle as two lines, then open up into two lines above the video (left) and two below it (right).
      const cells = [1, 2, 3, 4].map((n) => rect($(`.new-preloader_m${n}`)))
      dy = words.map((_, i) => (cells[i] && own[i] ? cells[i].top - own[i].top : 0))
      tx = words.map((_, i) => (cells[i] && own[i] ? (i < 2 ? cells[i].left - own[i].left : cells[i].right - own[i].right) : 0))
      startX = words.map(() => 0)
      startY = words.map(() => 28)
    } else {
      const cellTop = [$('.new-preloader_title-p3_c1'), $('.new-preloader_title-p3_c2'), $('.new-preloader_title-p3_c3'), $('.new-preloader_title-p3_c4')].map((c) => rect(c)?.top)
      // The p3 cells are zero-height lines: word 1 centres on its line, word 3 sits above, word 4 below.
      const place = [(t, h) => t - h / 2, (t) => t, (t, h) => t - h, (t) => t]
      dy = words.map((_, i) => (cellTop[i] != null && own[i] && i !== 1 ? place[i](cellTop[i], own[i].height) - own[i].top : 0))
      tx = [0, rect($('.new-preloader_title-p3_c2')) && own[1] ? rect($('.new-preloader_title-p3_c2')).left - own[1].left : 0, 0, 0]
      startX = words.map((_, i) => (p1 ? p1.left + own.slice(0, i).reduce((w, r) => w + r.width, 0) - own[i].left : 0))
      startY = words.map(() => 0)
    }
    const ease = 'power2.inOut'
    const tl = gsap.timeline({ defaults: { ease } }).timeScale(2.5)
    const T = (n, v, at) => tl.to(n, v, at < 1 ? at : at + 0.1)
    // initial states
    words.forEach((w, i) => gsap.set(w, { x: startX[i], y: startY[i], display: 'inline-block', ...(mobile ? { opacity: 0 } : {}) }))
    const lx0 = logoP1 ? logoP1.left - logoOwn.left : 0, ly0 = logoP1 ? logoP1.top - logoOwn.top : 0
    const ly1 = logoP2 ? logoP2.top - logoOwn.top : 0
    const sc0 = logoP1 ? Math.max(1, logoP1.height / logoOwn.height) : 1
    gsap.set(logo, { x: lx0, y: ly0 + 22, scale: sc0, transformOrigin: '0 0', opacity: 0 })
    gsap.set(box, { clipPath: 'inset(50% 0%)' }); gsap.set(video, { scale: 1.2 })
    gsap.set(loader, { '--progress': 0 })
    // logo in
    T(logo, { y: ly0, opacity: 1, duration: 0.94, ease: EASE.out }, 0)
    // counter and loader
    const count = gsap.timeline()
    COUNT.slice(1).forEach(([t, v], i) => count.to(state, { value: v, duration: t - COUNT[i][0], ease: 'none' }))
    count.eventCallback('onUpdate', update)
    tl.add(count, 1.196)
    // logo flies to the header, then across
    T(logo, { x: lx0, y: ly1, scale: 1, duration: 1.19 }, 1.196)
    T(logo, { x: 0, duration: 1.03 }, 2.873)
    // words slide into their columns
    ;[[1.374, 1.065], [1.507, 1.0], [1.656, 0.9], [1.857, 0.75]].forEach(([at, d], i) => T(words[i], { x: 0, y: 0, opacity: 1, duration: d }, at))
    tl.call(() => {
      onPreview(true)
      if (video.src) video.play().catch(() => {})
    }, null, 2.2)
    tl.call(() => {
      onPreview(false)
      video.pause()
    }, null, 5.25)
    T(words[0], { x: tx[0], y: dy[0], duration: 0.7 }, 3.057)
    T(words[1], { x: tx[1], y: dy[1], duration: 0.7 }, 3.057)
    T(words[2], { x: tx[2], y: dy[2], duration: 0.95 }, 2.923)
    T(words[3], { x: tx[3], y: dy[3], duration: 0.94 }, 2.939)
    T(box, { clipPath: 'inset(0% 0%)', duration: 0.92 }, 3.0); T(video, { scale: 1, duration: 0.92 }, 3.0)
    T(words[2], { x: 0, y: 0, duration: 0.89 }, 4.522); T(words[3], { x: 0, y: 0, duration: 0.94 }, 4.522)
    T(words[0], { x: 0, y: 0, duration: 0.69 }, 4.64); T(words[1], { x: 0, y: 0, duration: 0.69 }, 4.64)
    T(box, { clipPath: 'inset(50% 0%)', duration: 0.55 }, 4.6); T(video, { scale: 1.2, duration: 0.55 }, 4.6)
    tl.eventCallback('onComplete', async () => {
      await waitFor?.()
      if (disposed) return
      heroVideo?.play().catch(() => {})
      // Browser scroll restoration can run after hydration, behind the loader.
      if (heroVideo && (!location.hash || location.hash === '#hero')) scrollToTop()
      ctx.add(() => {
        const loaderMark = logo.querySelector('.kx-logo')
        const target = main?.querySelector('[data-header-logo] .kx-logo')
        const copy = main?.querySelector('#hero .hero-s_title')
        const from = rect(loaderMark), to = rect(target)
        const duration = copy ? 1.806 : 1.22
        const reveal = gsap.timeline({ onComplete: finish, defaults: { ease: 'sine.inOut' } }).timeScale(3)
        reveal.set(preloader, { pointerEvents: 'none' }, 0)
        if (copy) {
          // Bring the first viewport forward from the center of the loader.
          reveal.set(main, {
            zIndex: 11001, scale: 0.5, transformOrigin: '50% 50dvh',
            clipPath: 'inset(0px 0px calc(100% - 100dvh) 0px)',
          }, 0)
            .to(main, { scale: 1, duration, ease: 'power2.inOut' }, 0)
            .set(preloader, { display: 'none' }, duration)
            .set(main, { clearProps: 'transform,transformOrigin,clipPath,zIndex' }, duration)
        } else {
          reveal.to([$('.new-preloader_c_c'), loader], { opacity: 0, duration: 0.38 }, 0)
            .to([$('.preloader_bg'), $('.preloader_shadow')], { opacity: 0, duration: 1.08 }, 0.14)
        }

        if (from?.width && from.height && to?.width && to.height) {
          // Keep the mask above the page while the reveal is clipped.
          if (copy) {
            floatingMark = loaderMark.cloneNode(false)
            floatingMark.setAttribute('aria-hidden', 'true')
            preloader.parentElement.append(floatingMark)
            gsap.set(floatingMark, {
              position: 'fixed', top: from.top, left: from.left, width: from.width, height: from.height,
              backgroundColor: getComputedStyle(loaderMark).backgroundColor, zIndex: 11002, pointerEvents: 'none',
            })
            gsap.set(loaderMark, { visibility: 'hidden' })
          }
          const mark = floatingMark ?? loaderMark
          // The SVG is a centered `contain` mask; its box can be wider than the artwork.
          const logoWidth = (box) => Math.min(box.width, box.height * 1519 / 397)
          // Only the mask is hidden: the home link keeps its geometry and hit area.
          reveal.set(target, { visibility: 'hidden' }, 0)
            .to(mark, {
              transformOrigin: '50% 50%',
              x: to.left - from.left + (to.width - from.width) / 2,
              y: to.top - from.top + (to.height - from.height) / 2,
              scale: logoWidth(to) / logoWidth(from), duration,
            }, 0)
            .to(mark, { backgroundColor: getComputedStyle(target).backgroundColor, duration: 0.48 }, copy ? 0.98 : 0.44)
            .set(target, { clearProps: 'visibility' }, duration)
            .set(mark, { visibility: 'hidden' }, duration)
        } else {
          reveal.to(logo, { opacity: 0, duration: 0.38 }, 0)
        }
        if (copy) {
          reveal.set(copy, { visibility: 'visible' }, 0)
            .fromTo(copy, { opacity: 0, y: 12 }, {
              opacity: 1, y: 0, duration: 0.94, ease: 'power2.out', clearProps: 'opacity,transform',
            }, 0.95)
        }
      })
    })
  })
  return {
    progress(value) {
      available = Math.max(available, value)
      update()
    },
    dispose() { disposed = true; video.pause(); floatingMark?.remove(); release(); ctx.revert() },
  }
}
