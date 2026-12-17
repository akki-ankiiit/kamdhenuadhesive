"use client";
import { useLayoutEffect, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { initPageMotion } from './animations'
import { initSmoothScroll } from './animations/smoothScroll'
import { runPreloader, leave, enter, cancelTransition } from './animations/pageTransitions'
import { waitForFirstScreenMedia } from './animations/mediaGate'

let loaded = false

/** Persistent wrapper: first-load preloader, Lenis smooth scroll and the page-leave transition. */
export function useSiteMotion(ref) {
  const router = useRouter()
  const pathname = usePathname()
  useLayoutEffect(() => {
    const root = ref.current
    const html = document.documentElement
    html.classList.add('js-anim', 'w-mod-js')
    let stopSmooth = initSmoothScroll()
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    let cancelLoad
    const ready = () => {
      loaded = true
      root.removeAttribute('data-motion-loading')
      window.dispatchEvent(new Event('lenval:motion-ready'))
    }
    const change = () => {
      stopSmooth(); stopSmooth = initSmoothScroll()
      if (query.matches && root.hasAttribute('data-motion-loading')) {
        cancelLoad?.()
        root.querySelector('[data-preloader]')?.style.setProperty('display', 'none')
        ready()
      }
    }
    query.addEventListener('change', change)
    if (!loaded) {
      root.setAttribute('data-motion-loading', '')
      const media = waitForFirstScreenMedia(root)
      cancelLoad = runPreloader({ preloader: root.querySelector('[data-preloader]'), percentEl: root.querySelector('[data-preloader-percent]'), onComplete: ready, waitFor: () => media })
    } else root.querySelector('[data-preloader]')?.style.setProperty('display', 'none')
    return () => {
      cancelLoad?.(); cancelTransition(); stopSmooth()
      query.removeEventListener('change', change)
      root.removeAttribute('data-motion-loading')
    }
  }, [ref])

  useEffect(() => {
    const root = ref.current
    let disposed = false, busy = false
    const click = async (event) => {
      const link = event.target.closest('a[href]')
      if (!link || !link.closest('.vx') || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || link.closest('[data-modal-menu-btn]')) return
      event.preventDefault(); event.stopPropagation()
      if (busy) return
      busy = true
      const completed = await leave({ container: root.querySelector('[data-barba="container"]') })
      busy = false
      if (!disposed && completed) router.push(url.pathname + url.search + url.hash)
    }
    root.addEventListener('click', click, true)
    return () => { disposed = true; root.removeEventListener('click', click, true); cancelTransition() }
  }, [router, ref, pathname])
}

export function usePageMotion(ref, namespace) {
  useLayoutEffect(() => {
    const root = ref.current
    let cleanup, frame, disposed = false
    const setup = () => {
      if (disposed || cleanup) return
      enter({ container: root, resetScroll: false })
      cleanup = initPageMotion(root)
    }
    frame = requestAnimationFrame(() => {
      if (!root.closest('[data-motion-loading]')) setup()
      else window.addEventListener('lenval:motion-ready', setup, { once: true })
    })
    return () => {
      disposed = true; cancelAnimationFrame(frame)
      window.removeEventListener('lenval:motion-ready', setup)
      cleanup?.()
    }
  }, [ref, namespace])
}
