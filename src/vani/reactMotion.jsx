"use client";
import { useLayoutEffect, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { initPageMotion } from './animations'
import { initSmoothScroll } from './animations/smoothScroll'
import { leave, enter, cancelTransition } from './animations/pageTransitions'

export function useSiteMotion(ref) {
  const router = useRouter()
  const pathname = usePathname()
  useLayoutEffect(() => {
    let stopSmooth = initSmoothScroll()
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      stopSmooth(); stopSmooth = initSmoothScroll()
    }
    query.addEventListener('change', change)
    return () => {
      cancelTransition(); stopSmooth()
      query.removeEventListener('change', change)
    }
  }, [])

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
    let cleanup
    const frame = requestAnimationFrame(() => {
      enter({ container: root, resetScroll: false })
      cleanup = initPageMotion(root)
    })
    return () => {
      cancelAnimationFrame(frame)
      cleanup?.()
    }
  }, [ref, namespace])
}
