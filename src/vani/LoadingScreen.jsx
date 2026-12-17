"use client";
import { useEffect, useRef } from "react";
import { runPreloader } from "./animations/pageTransitions";
import { HERO } from "./data";
import Preloader from "./Preloader";

export default function LoadingScreen({ main, setLoading }) {
  const wrapper = useRef(null);
  useEffect(() => {
    const root = main.current;
    const preloader = wrapper.current.querySelector('[data-preloader]');
    const preview = preloader.querySelector('.new-preloader_img video');
    const hero = root.querySelector('#hero video');
    const controller = new AbortController();
    const { signal } = controller;
    // Reuse the hero's downloaded video for the original loader preview.
    if (!hero) preview.src = HERO.video;
    else if (hero.src) preview.src = hero.src;
    else hero.addEventListener('loadedmetadata', () => {
      preview.src = hero.src;
      if (playing) preview.play().catch(() => {});
    }, { once: true, signal });
    let playing = false;
    const loaded = document.readyState === 'complete' ? Promise.resolve() :
      new Promise(resolve => window.addEventListener('load', resolve, { once: true, signal }));
    const images = Array.from(root.querySelectorAll('img'), image => {
      image.loading = 'eager';
      return image.decode();
    });
    for (const group of root.querySelectorAll('[data-preload-images]')) {
      for (const src of JSON.parse(group.dataset.preloadImages)) {
        const image = new Image();
        image.src = src;
        images.push(image.decode());
      }
    }
    const tasks = [loaded, document.fonts.ready, ...images];
    let pending = tasks.length;
    let resolveReady;
    const ready = new Promise(resolve => { resolveReady = resolve; });
    const animation = runPreloader({
      preloader,
      percentEl: preloader.querySelector('[data-preloader-percent]'),
      onComplete: () => setLoading(false),
      onPreview: active => { playing = active; },
      waitFor: () => ready,
    });
    // Count outstanding scene groups separately: each resolves only after
    // its models have been parsed or the component has selected its fallback.
    const scenes = () => root.querySelectorAll('[data-asset-pending]').length;
    const groups = scenes();
    const check = () => {
      if (signal.aborted) return;
      const remaining = scenes();
      const weight = groups ? 0.35 : 1;
      const fraction = weight * (1 - pending / tasks.length) +
        (1 - weight) * (1 - remaining / Math.max(1, groups));
      const complete = !pending && !remaining;
      animation.progress(complete ? 100 : Math.min(99, Math.floor(fraction * 100)));
      if (complete) resolveReady();
    };
    const observer = new MutationObserver(check);
    observer.observe(root, { subtree: true, childList: true, attributeFilter: ['data-asset-pending'] });
    const settled = () => { pending--; check(); };
    for (const task of tasks) task.then(settled, settled);
    return () => {
      controller.abort();
      observer.disconnect();
      animation.dispose();
    };
  }, [main, setLoading]);

  return <div className="vx" ref={wrapper}><Preloader /></div>;
}
