"use client";
import dynamic from "next/dynamic";
import {compactModels} from '@/lib/modelVariant';
import Image from "next/image";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import "@/vani/animations/gsapConfig";
import { getLenis } from "@/vani/animations/smoothScroll";
import { useHomeTour } from "./HomeTour";
import BookVisit from "@/van/BookVisit";
import JourneyContent from "./JourneyContent";
import { JOURNEY, STEPS } from "./lib/journeyConfig";
import { clamp01, smootherStep } from "./lib/journeyTimeline";
import type { JourneyState } from "./MobileVanScene";
import styles from "./mobile-van.module.css";

const Scene = dynamic(() => import("./MobileVanScene"), { ssr: false });

const MOBILE_QUERY = "(max-width: 860px)";

class SceneBoundary extends Component<{
  children: ReactNode;
  onFailure: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error("Mobile van scene unavailable:", error);
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const never = () => () => {};
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const reveal = (p: number, start: number, length = 0.03) =>
  smootherStep((p - start) / length);

/** Writes the scroll-driven state of the text layer straight onto the DOM, no React renders per frame. */
function applyText(root: HTMLElement, p: number) {
  const intro = root.querySelector<HTMLElement>("[data-intro]");
  if (intro) {
    const out = 1 - reveal(p, 0.058, 0.03);
    intro.inert = out < 0.1;
    intro.style.opacity = String(out);
    intro.style.visibility = out < 0.01 ? "hidden" : "visible";
    intro.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
      el.style.transform = `translateY(${(1 - out) * -12}px)`;
    });
  }
  const steps = root.querySelectorAll<HTMLElement>("[data-step]");
  steps.forEach((li, i) => {
    const [w0, w1] = STEPS[i].window;
    const last = i === STEPS.length - 1;
    const base = w0 - 0.028;
    const gone = last ? 0 : reveal(p, w1, 0.026);
    const parts: [string, number][] = [
      ["number", 0],
      ["h3", 0.008],
      ["p", 0.016],
    ];
    let overall = 0;
    for (const [kind, delay] of parts) {
      const r = reveal(p, base + delay, 0.021) * (1 - gone);
      overall = Math.max(overall, r);
      const el = li.querySelector<HTMLElement>(
        kind === "number"
          ? "[data-line]:first-child"
          : kind === "h3"
            ? "h3 [data-line]"
            : ":scope > p",
      );
      if (!el) continue;
      if (kind === "h3") {
        el.style.opacity = String(r);
        el.style.transform = `translateY(${(1 - r) * 24}px)`;
      } else {
        el.style.opacity = String(r);
        el.style.transform = `translateY(${(1 - r) * 24}px)`;
      }
    }
    const visible = overall > 0.45;
    li.style.visibility = overall < 0.01 ? "hidden" : "visible";
    if (li.dataset.active !== String(visible)) {
      li.dataset.active = String(visible);
      li.setAttribute("aria-hidden", String(!visible));
      if (visible) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
      if (visible) li.removeAttribute("inert");
      else li.setAttribute("inert", "");
    }
    const cta = li.querySelector<HTMLElement>("[data-cta]");
    if (cta) {
      const c = reveal(p, JOURNEY.cta[0], 0.03);
      cta.style.opacity = String(c);
      cta.style.transform = `translateY(${(1 - c) * 24}px)`;
      cta.dataset.live = String(c > 0.6);
      if (c > 0.6) cta.removeAttribute("inert");
      else cta.setAttribute("inert", "");
    }
  });
}

export default function MobileVanJourney() {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const state = useRef<JourneyState>({ progress: 0, invalidate: null });
  const follow = useRef<() => void>(() => {});
  const override = useRef<number | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [layout, setLayout] = useState<"desktop" | "mobile">("desktop");
  const [readout, setReadout] = useState("");
  const [shown, setShown] = useState(0);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => matchMedia(REDUCED).matches,
    () => false,
  );
  const [failed, setFailed] = useState(false);
  const debug = useSyncExternalStore(
    never,
    () =>
      process.env.NODE_ENV === "development" &&
      new URLSearchParams(location.search).get("vanDebug") === "1",
    () => false,
  );
  const clean = debug && new URLSearchParams(location.search).has("clean");
  const mode: "live" | "static" = reduced || failed ? "static" : "live";

  useEffect(() => {
    const el = rootRef.current;
    if (!el || mode !== "live") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: compactModels() ? "1000px 0px" : "1900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = pinRef.current;
    const lost = () => setFailed(true);
    el?.addEventListener("webglcontextlost", lost, true);
    return () => el?.removeEventListener("webglcontextlost", lost, true);
  }, [mode]);

  useEffect(() => {
    if (mode !== "live") return;
    const pin = pinRef.current;
    const copy = copyRef.current;
    if (!pin || !copy) return;
    const proxy = { p: 0 };
    const apply = (p: number) => {
      state.current.progress = p;
      if (debug) pin.dataset.progress = String(p);
      applyText(copy, p);
      if (debug && !clean) setShown(p);
      state.current.invalidate?.();
    };
    const media = gsap.matchMedia();
    const build = (isMobile: boolean) => {
      setLayout(isMobile ? "mobile" : "desktop");
      const vh = isMobile ? JOURNEY.scrollMobileVh : JOURNEY.scrollDesktopVh;
      const tween = gsap.fromTo(
        proxy,
        { p: 0 },
        {
          p: 1,
          ease: "none",
          onUpdate: () => {
            if (override.current === null) apply(proxy.p);
          },
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${(window.innerHeight * vh) / 100}`,
            pin: true,
            anticipatePin: 1,
            // Pin measurements temporarily render at zero. A restored scroll position
            // may not emit another scroll event after that measurement.
            onRefresh: (trigger) => {
              if (override.current === null) apply(trigger.progress);
            },
            // Lenis already smooths the scroll; keep the extra scrub short when it is running
            scrub: getLenis() ? JOURNEY.scrub.lenis : JOURNEY.scrub.native,
          },
        },
      );
      apply(tween.scrollTrigger ? tween.scrollTrigger.progress : 0);
      // The site's first-load film resets scroll. Resume only a reload inside this pin.
      const key = `van-progress:${location.href}`;
      const save = () => {
        const trigger = tween.scrollTrigger;
        try {
          if (trigger?.isActive)
            sessionStorage.setItem(key, String(trigger.progress));
          else sessionStorage.removeItem(key);
        } catch {
          /* Storage may be disabled. */
        }
      };
      const resume = () => {
        const nav = performance.getEntriesByType("navigation")[0] as
          PerformanceNavigationTiming | undefined;
        const trigger = tween.scrollTrigger;
        let p: number;
        try {
          p = Number(sessionStorage.getItem(key));
          sessionStorage.removeItem(key);
        } catch {
          return;
        }
        if (nav?.type !== "reload" || !trigger || !(p > 0 && p < 1)) return;
        trigger.refresh();
        const y = trigger.start + (trigger.end - trigger.start) * p;
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
        trigger.update();
        trigger.getTween()?.progress(1);
        tween.progress(p, true);
        apply(p);
      };
      window.addEventListener("pagehide", save);
      if (document.querySelector("[data-motion-loading]"))
        window.addEventListener("lenval:motion-ready", resume, { once: true });
      else resume();
      return () => {
        window.removeEventListener("pagehide", save);
        window.removeEventListener("lenval:motion-ready", resume);
        proxy.p = 0;
      };
    };
    media.add(`(min-width: 861px)`, () => build(false));
    media.add(MOBILE_QUERY, () => build(true));
    const w = window as unknown as {
      __vanSetProgress?: (p: number | null) => void;
    };
    if (debug) {
      follow.current = () => w.__vanSetProgress?.(null);
      w.__vanSetProgress = (p) => {
        override.current = p;
        apply(p === null ? proxy.p : clamp01(p));
      };
    }
    return () => {
      media.revert();
      delete w.__vanSetProgress;
      override.current = null;
    };
  }, [mode, debug, clean]);

  useEffect(() => {
    if (!debug || clean) return;
    const id = window.setInterval(() => {
      const d = state.current.debug;
      if (!d) return;
      const { pose } = d;
      setReadout(
        `progress ${state.current.progress.toFixed(3)}  u ${pose.u.toFixed(3)}\ndistance ${pose.distance.toFixed(1)} m  speed ${pose.speed.toFixed(0)} m/progress  step ${STEPS.find((s) => state.current.progress >= s.window[0] && state.current.progress <= s.window[1])?.n ?? "–"}\nsteer L ${((pose.steerLeft * 180) / Math.PI).toFixed(1)}° R ${((pose.steerRight * 180) / Math.PI).toFixed(1)}°\ncam ${d.camera.position
          .toArray()
          .map((n) => n.toFixed(1))
          .join(", ")}`,
      );
    }, 120);
    return () => clearInterval(id);
  }, [debug, clean]);

  const [houseReady, setHouseReady] = useState(false);
  const [houseFailed, setHouseFailed] = useState(false);
  const onHouseFailure = useCallback(() => setHouseFailed(true), []);
  const onHouseReady = useCallback(() => setHouseReady(true), []);
  const { tour, button, dialog } = useHomeTour(
    mode,
    failed,
    houseReady,
    houseFailed,
  );
  const viewer = dialog(
    <>
      {((near && mode === "live") || tour) && (
        <SceneBoundary onFailure={() => setFailed(true)}>
          <Scene
            state={state}
            layout={layout}
            debug={debug && !clean}
            onReady={onReady}
            onHouseReady={onHouseReady}
            onHouseFailure={onHouseFailure}
            tour={tour}
          />
        </SceneBoundary>
      )}
      {!tour && (
        <div
          className={styles.poster}
          style={{
            opacity: ready ? 0 : 1,
            backgroundImage: near
              ? "url(/images/van-journey-0.webp)"
              : undefined,
          }}
        />
      )}
    </>,
  );
  if (mode === "static") {
    // Replace the entire section: ScrollTrigger owns the pin's spacer parent.
    return (
      <section
        key="static"
        data-bg="light"
        ref={rootRef}
        className={styles.section}
        id="mobile-van"
        aria-label="Kamdhenu mobile van journey"
      >
        {viewer}
        <div className={`wrap ${styles.fallback}`}>
          <header className={styles.fallbackIntro}>
            <h2>
              From our doorstep <em>to yours</em>
            </h2>
            <p>
              Schedule a visit, experience our products and get them delivered
              to your site.
            </p>
          </header>
          {STEPS.map((step, i) => (
            <article key={step.n} className={styles.fallbackStep}>
              <div>
                <span className={styles.number}>{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
                {i === STEPS.length - 1 && (
                  <div className={styles.cta}>
                    <BookVisit />
                    {button}
                  </div>
                )}
              </div>
              <figure>
                <Image
                  src={`/images/van-journey-${i + 1}.webp`}
                  alt=""
                  fill
                  sizes="(max-width: 860px) 100vw, 50vw"
                  style={{ objectFit: "contain" }}
                />
              </figure>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      data-bg="light"
      ref={rootRef}
      className={styles.section}
      id="mobile-van"
      aria-label="Kamdhenu mobile van journey"
    >
      <div
        ref={pinRef}
        className={styles.pin}
        data-journey=""
        data-ready={ready}
      >
        {viewer}
        <JourneyContent ref={copyRef} tourButton={button} />
        {debug && !clean && (
          <div className={styles.debug}>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{readout}</pre>
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={shown}
              aria-label="Journey progress"
              onChange={(e) =>
                (
                  window as unknown as { __vanSetProgress: (p: number) => void }
                ).__vanSetProgress(+e.target.value)
              }
            />
            <button type="button" onClick={() => follow.current()}>
              Follow scroll
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
