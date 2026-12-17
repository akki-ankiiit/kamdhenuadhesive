"use client";
import { useEffect, useState } from "react";
import { lockScroll } from "./animations/smoothScroll";
import KamdhenuLogo from "./KamdhenuLogo";
import styles from "./LoadingScreen.module.css";

export default function LoadingScreen({ main, setLoading }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const root = main.current;
    const unlock = lockScroll();
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(() => setSlow(true), 45000);
    let pageReady = false;
    const check = () => {
      if (!pageReady || signal.aborted || root.querySelector('[data-asset-pending]')) return;
      setLoading(false);
    };

    // Scene owners remove their marker only after parsing the models or
    // switching to their fallback. A network response alone isn't sufficient.
    const observer = new MutationObserver(check);
    observer.observe(root, { subtree: true, childList: true, attributeFilter: ['data-asset-pending'] });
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
    const videos = Array.from(root.querySelectorAll('video[src]'), video => {
      if (video.readyState === 4 || video.error || video.preload === 'none') return;
      return new Promise(resolve => {
        video.addEventListener('canplaythrough', resolve, { once: true, signal });
        video.addEventListener('error', resolve, { once: true, signal });
      });
    });
    Promise.allSettled([loaded, document.fonts.ready, ...images, ...videos]).then(() => {
      pageReady = true;
      check();
    });
    return () => {
      controller.abort();
      observer.disconnect();
      clearTimeout(timer);
      unlock();
    };
  }, [main, setLoading]);

  return (
    <div className={`vx ${styles.screen}`} data-preloader="">
      <div className={styles.content} role="status">
        <KamdhenuLogo />
        <progress aria-label="Loading website" />
        <span>Loading…</span>
        {slow && <button onClick={() => location.reload()}>Retry loading</button>}
      </div>
    </div>
  );
}
