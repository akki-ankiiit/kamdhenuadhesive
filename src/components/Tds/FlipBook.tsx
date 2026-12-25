"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";
import ZoomControls from "./ZoomControls";
import styles from "./FlipBook.module.css";

const RATIO = 595 / 842;
const STRIPS = 14;
const SPINE_LEFT = "linear-gradient(90deg, rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.03) 5%, transparent 11%)";
const SPINE_RIGHT = "linear-gradient(270deg, rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.03) 5%, transparent 11%)";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Angle in degrees of the paper at `s` (0 spine, 1 free edge) when the turn is at `t`.
 *  The free edge leads as the page lifts and trails as it lands, which bends the sheet. */
const angleAt = (s: number, t: number) =>
  180 * t + (s - 0.5) * (40 * Math.sin(2 * Math.PI * t) - 30 * Math.sin(Math.PI * t));

type Layout = { width: number; spread: boolean };
type Drag = { x: number; y: number; lastX: number; lastTime: number; speed: number; pos: number; right: boolean; moved: boolean };

export default function FlipBook({ name, pages }: { name: string; pages: string[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const lefts = useRef<(HTMLDivElement | null)[]>([]);
  const rights = useRef<(HTMLDivElement | null)[]>([]);
  const strips = useRef<(HTMLDivElement | null)[]>([]);
  const castLeft = useRef<HTMLDivElement>(null);
  const castRight = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const reduced = useReducedMotion();

  const [layout, setLayout] = useState<Layout | null>(null);
  const [zoom, setZoom] = useState(1);
  const zoomed = zoom > 1;
  // Point of the page, as fractions, to keep in the middle when the zoom changes.
  const focus = useRef({ x: 0.5, y: 0 });
  // Number of turned sheets. On narrow screens every page is its own sheet.
  const [target, setTarget] = useState(0);
  const targetRef = useRef(0);
  const pos = useMotionValue(0);

  const spread = layout?.spread ?? true;
  const width = (layout?.width ?? 0) * zoom;
  const last = spread ? pages.length / 2 : pages.length - 1;

  const draw = useCallback(
    (value: number) => {
      if (!book.current || !sheet.current || !width) return;
      const p = clamp(value, 0, last);
      const leaf = Math.floor(p);
      const t = p - leaf;
      const turning = t > 0.0005;

      const left = spread ? 2 * leaf - 1 : -1;
      const right = spread ? 2 * leaf + (turning ? 2 : 0) : leaf + (turning ? 1 : 0);
      lefts.current.forEach((el, i) => el && (el.style.visibility = i === left ? "visible" : "hidden"));
      rights.current.forEach((el, i) => el && (el.style.visibility = i === right ? "visible" : "hidden"));

      // A closed book shows one page, so slide it to the middle.
      const shift = spread ? (Math.max(0, p - last + 1) - Math.max(0, 1 - p)) * (width / 2) : 0;
      book.current.style.transform = `translateX(${shift}px)`;

      sheet.current.style.visibility = turning ? "visible" : "hidden";
      const lift = Math.sin(Math.PI * t);
      castRight.current!.style.opacity = String(right < pages.length ? lift * (1 - t) : 0);
      castLeft.current!.style.opacity = String(left >= 0 ? lift * t : 0);
      if (!turning) return;

      const front = `url("${pages[spread ? 2 * leaf : leaf]}")`;
      const back = spread ? `url("${pages[2 * leaf + 1]}")` : "none";
      const step = width / STRIPS;
      let x = 0;
      let z = 0;
      strips.current.forEach((strip, i) => {
        if (!strip) return;
        const angle = angleAt((i + 0.5) / STRIPS, t);
        const rad = (angle * Math.PI) / 180;
        strip.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${-angle}deg)`;
        x += step * Math.cos(rad);
        z += step * Math.sin(rad);
        const [a, b] = strip.children as unknown as HTMLElement[];
        a.style.backgroundImage = `${SPINE_LEFT}, ${front}`;
        b.style.backgroundImage = `${SPINE_RIGHT}, ${back}`;
        const shade = String((1 - Math.abs(Math.cos(rad))) * 0.38);
        (a.firstChild as HTMLElement).style.opacity = shade;
        (b.firstChild as HTMLElement).style.opacity = shade;
      });
    },
    [last, pages, spread, width],
  );

  useLayoutEffect(() => {
    draw(pos.get());
    return pos.on("change", draw);
  }, [draw, pos]);

  const goTo = useCallback(
    (next: number) => {
      const to = clamp(next, 0, last);
      targetRef.current = to;
      setTarget(to);
      if (reduced) pos.jump(to);
      else animate(pos, to, { type: "spring", visualDuration: 0.8, bounce: 0, restDelta: 0.0005 });
    },
    [last, pos, reduced],
  );

  useLayoutEffect(() => {
    const el = stage.current!;
    let wasSpread: boolean | null = null;
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const nextSpread = w / h > 1;
      const gutter = w < 700 ? 16 : 24;
      const fit = Math.min((h - gutter * 2) * RATIO, (w - gutter * 2) / (nextSpread ? 2 : 1));
      if (wasSpread !== null && wasSpread !== nextSpread) {
        const at = targetRef.current;
        const to = nextSpread ? Math.ceil(at / 2) : Math.max(0, Math.min(2 * at - 1, pages.length - 1));
        targetRef.current = to;
        setTarget(to);
        pos.jump(to);
      }
      wasSpread = nextSpread;
      setLayout({ width: Math.floor(fit), spread: nextSpread });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
      pos.stop();
    };
  }, [pages.length, pos]);

  useLayoutEffect(() => {
    const el = stage.current!;
    el.scrollLeft = focus.current.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = focus.current.y * el.scrollHeight - el.clientHeight / 2;
  }, [zoom, spread]);

  const changeZoom = (next: number) => {
    const el = stage.current!;
    focus.current = zoomed
      ? {
          x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
          y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
        }
      : { x: 0.5, y: 0 };
    setZoom(next);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // The book stays mounted while its closed dialog fades out.
      if (!stage.current?.closest("dialog")?.open) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") goTo(targetRef.current + 1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(targetRef.current - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [goTo]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary || (zoomed && e.pointerType !== "mouse")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = book.current!.getBoundingClientRect();
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: e.timeStamp,
      speed: 0,
      pos: pos.get(),
      right: e.clientX > box.left + box.width / 2,
      moved: false,
    };
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (zoomed) {
      stage.current!.scrollLeft -= e.clientX - d.lastX;
      stage.current!.scrollTop -= e.movementY;
      d.lastX = e.clientX;
      return;
    }
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < 6) return;
      d.moved = true;
      d.x = e.clientX;
      pos.stop();
      d.pos = pos.get();
    }
    const elapsed = e.timeStamp - d.lastTime;
    if (elapsed > 0) d.speed = (e.clientX - d.lastX) / elapsed;
    d.lastX = e.clientX;
    d.lastTime = e.timeStamp;

    // Solve for the turn that puts the free edge under the pointer.
    const dx = ((e.clientX - d.x) / width) * (spread ? 1 : 2);
    let leaf = Math.floor(d.pos);
    let edge = Math.cos(Math.PI * (d.pos - leaf));
    if (d.pos - leaf < 0.001 && dx > 0) {
      leaf -= 1;
      edge = -1;
    }
    pos.set(clamp(leaf + Math.acos(clamp(edge + dx, -1, 1)) / Math.PI, 0, last));
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || zoomed) return;
    if (!d.moved) {
      const box = book.current!.getBoundingClientRect();
      const inside = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom;
      if (e.type === "pointerup" && inside) goTo(targetRef.current + (d.right ? 1 : -1));
      return;
    }
    const p = pos.get();
    const flick = e.type === "pointerup" && e.timeStamp - d.lastTime < 80 && Math.abs(d.speed) > 0.35;
    // A quarter of a turn in the drag's direction is enough to complete it.
    const settled = p > d.pos ? Math.floor(p + 0.75) : Math.ceil(p - 0.75);
    goTo(flick ? (d.speed < 0 ? Math.ceil(p) : Math.floor(p)) : settled);
  };

  const first = spread ? Math.max(1, target * 2) : target + 1;
  const second = spread && target > 0 && target < last ? first + 1 : null;
  // The pages visible at each stop: the cover, each pair, then the back.
  const openings = Array.from({ length: last + 1 }, (_, i) =>
    spread ? [2 * i - 1, 2 * i].filter((page) => page >= 0 && page < pages.length) : [i],
  );
  const height = width / RATIO;
  const step = width / STRIPS;

  return (
    <>
      <div
        ref={stage}
        className={styles.stage}
        data-zoomed={zoomed || undefined}
        data-lenis-prevent=""
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className={styles.canvas}>
          <div
            ref={book}
            className={styles.book}
            style={{ width: spread ? width * 2 : width, height, perspective: width * 6 }}
          >
            {spread && (
              <div className={styles.slot} style={{ left: 0, width }}>
                {pages.map((src, i) => i % 2 === 1 && (
                  <div key={src} ref={(el) => { lefts.current[i] = el; }} className={styles.page}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`${name} data sheet, page ${i + 1}`} draggable={false} />
                    <i style={{ backgroundImage: SPINE_RIGHT }} />
                  </div>
                ))}
                <div ref={castLeft} className={`${styles.cast} ${styles.castLeft}`} />
              </div>
            )}
            {!spread && <div ref={castLeft} hidden />}
            <div className={styles.slot} style={{ right: 0, width }}>
              {pages.map((src, i) => (!spread || i % 2 === 0) && (
                <div key={src} ref={(el) => { rights.current[i] = el; }} className={styles.page}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${name} data sheet, page ${i + 1}`} draggable={false} />
                  <i style={{ backgroundImage: SPINE_LEFT }} />
                </div>
              ))}
              <div ref={castRight} className={`${styles.cast} ${styles.castRight}`} />
            </div>
            <div ref={sheet} className={styles.sheet} style={{ left: spread ? width : 0 }} aria-hidden>
              {Array.from({ length: STRIPS }, (_, i) => (
                <div key={i} ref={(el) => { strips.current[i] = el; }} className={styles.strip} style={{ width: step }}>
                  {/* Faces overlap by half a pixel to hide the joins. */}
                  <div
                    className={styles.face}
                    style={{ backgroundSize: `${width}px ${height}px`, backgroundPosition: `${0.5 - i * step}px 0` }}
                  >
                    <i />
                  </div>
                  <div
                    className={`${styles.face} ${styles.back}`}
                    style={{ backgroundSize: `${width}px ${height}px`, backgroundPosition: `${0.5 - (STRIPS - 1 - i) * step}px 0` }}
                  >
                    <i />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={styles.controls}>
        <p className={styles.count} aria-live="polite">
          {second ? `Pages ${first}–${second}` : `Page ${first}`} of {pages.length}
        </p>
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.button}
            aria-label="Previous page"
            disabled={target === 0}
            onClick={() => goTo(targetRef.current - 1)}
          >
            <ChevronLeft />
          </button>
          <div className={styles.thumbs} role="group" aria-label="Pages">
            {openings.map((group, i) => (
              <button
                key={group[0]}
                type="button"
                className={styles.thumb}
                aria-label={group.length > 1 ? `Pages ${group[0] + 1} and ${group[1] + 1}` : `Page ${group[0] + 1}`}
                aria-current={i === target ? "page" : undefined}
                onClick={() => goTo(i)}
              >
                {group.map((page) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={page} src={pages[page]} alt="" draggable={false} />
                ))}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.button}
            aria-label="Next page"
            disabled={target === last}
            onClick={() => goTo(targetRef.current + 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <ZoomControls zoom={zoom} onZoom={changeZoom} />
      </div>
    </>
  );
}
