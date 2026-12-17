import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { CustomEase } from 'gsap/CustomEase'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, Observer)

ScrollTrigger.config({ ignoreMobileResize: true })
gsap.config({ nullTargetWarn: false })

// Exact curves preserved in src/styles/embeds.css from the original site.
export const EASE = {
  out: CustomEase.create('lenvalOut', '0.25, 1, 0.5, 1'),
  inOut: CustomEase.create('lenvalInOut', '0.76, 0, 0.24, 1'),
  css: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
}

export const DURATION = { fast: 0.4, base: 0.8, slow: 1.2 }

export const MQ = { desktop: '(min-width: 992px)', tablet: '(max-width: 991px)', mobile: '(max-width: 767px)' }

const RM_QUERY = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(RM_QUERY).matches

export function onReducedMotionChange(cb) {
  const mq = window.matchMedia(RM_QUERY)
  const h = () => cb(mq.matches)
  mq.addEventListener('change', h)
  return () => mq.removeEventListener('change', h)
}

/**
 * Cleanup collector. Every animation module returns `scope.revert` so callers
 * (React effects, page transitions) tear down uniformly.
 */
export function createScope(root) {
  const cleanups = []
  const ctx = gsap.context(() => {}, root || undefined)
  return {
    ctx,
    add(fn) {
      let out
      ctx.add(() => {
        out = fn()
      })
      if (typeof out === 'function') cleanups.push(out)
      return out
    },
    onCleanup(fn) {
      cleanups.push(fn)
    },
    revert() {
      while (cleanups.length) {
        try {
          cleanups.pop()()
        } catch (e) {
          console.warn('[motion] cleanup failed', e)
        }
      }
      ctx.revert()
    },
  }
}

// Dedupe: one ScrollTrigger per key. Re-registering the same key kills the old one.
const triggers = new Map()

export function registerTrigger(key, vars) {
  triggers.get(key)?.kill()
  const st = ScrollTrigger.create(vars)
  triggers.set(key, st)
  return st
}

export function killTrigger(key) {
  triggers.get(key)?.kill()
  triggers.delete(key)
}

export function killTriggersWithPrefix(prefix) {
  for (const k of [...triggers.keys()]) if (k.startsWith(prefix)) killTrigger(k)
}

export const q = (root, sel) => Array.from((root || document).querySelectorAll(sel))

export function onceFonts(cb) {
  const run = () => cb()
  if (document.fonts?.ready) document.fonts.ready.then(run)
  else run()
}

export { gsap, ScrollTrigger, SplitText, Flip, CustomEase, Observer }
