"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Video = { id: string; title: string };

const VIDEOS: Video[] = [
  { id: "-P3eogiFtt8", title: "The legacy that strengthened India now bonds it" },
  { id: "6gwEOQhsuH8", title: "Aarambh event by IIID x Kamdhenu Adhesive" },
  { id: "_lct_vl9CAA", title: "Technical series: application and techniques" },
  { id: "85_BbGeFEoA", title: "Technical series: open time test" },
  { id: "n4OXsMx6kbY", title: "Maan ki baat with a customer at Vaishno Devi Mandir, Raipur" },
  { id: "VPoQmdzQjWU", title: "Production manager testimonial" },
  { id: "fzdUXOvPJh4", title: "Customer review" },
  { id: "jrq1PSx68SI", title: "Contractor Mohit Pawar on fast delivery and a strong bond" },
];

const COPIES = 3;
const SPEED = 24; // px per second

function Slide({ video, index, copy, playing, onPlay }: {
  video: Video;
  index: number;
  copy: number;
  playing: string | null;
  onPlay: (key: string) => void;
}) {
  const key = `${copy}-${video.id}`;
  const isPlaying = playing === key;
  const clone = copy !== 1;
  return (
    <li
      className="w-[min(78vw,420px)] shrink-0"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${VIDEOS.length}`}
      aria-hidden={clone || undefined}
      inert={clone || undefined}
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-[var(--carbon)]">
        {isPlaying ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => onPlay(key)}
            aria-label={`Play video: ${video.title}`}
            className="group absolute inset-0 block h-full w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/25" />
            <svg
              viewBox="0 0 68 48"
              className="absolute left-1/2 top-1/2 w-16 -translate-x-1/2 -translate-y-1/2 drop-shadow-lg transition-transform duration-200 group-hover:scale-110 group-active:scale-95"
              aria-hidden="true"
            >
              <path
                d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.2 34 .2 34 .2S12.8.2 7.5 1.7a8.5 8.5 0 0 0-6 6C0 13 0 24 0 24s0 11 1.5 16.3a8.5 8.5 0 0 0 6 6C12.8 47.8 34 47.8 34 47.8s21.2 0 26.5-1.5a8.5 8.5 0 0 0 6-6C68 35 68 24 68 24s0-11-1.5-16.3z"
                fill="#f00"
              />
              <path d="M27 14v20l17.3-10z" fill="#fff" />
            </svg>
          </button>
        )}
      </div>
    </li>
  );
}

export default function VideoCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const pausedRef = useRef(false);
  const movingUntil = useRef(0);
  const hold = (on: boolean) => {
    pausedRef.current = on || playing !== null;
  };

  const setWidth = () => {
    const el = track.current;
    return el ? el.scrollWidth / COPIES : 0;
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    el.style.scrollSnapType = "none";
    el.scrollLeft = setWidth();
    el.style.scrollSnapType = "";
    // Identical copies sit on both sides, so jumping by one set is invisible.
    const wrap = () => {
      const w = setWidth();
      if (!w) return;
      if (el.scrollLeft < w * 0.5) el.scrollLeft += w;
      else if (el.scrollLeft > w * 1.5) el.scrollLeft -= w;
    };
    const resize = () => {
      el.scrollLeft = setWidth() + (el.scrollLeft % Math.max(setWidth(), 1));
    };
    el.addEventListener("scroll", wrap, { passive: true });
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (now < movingUntil.current || Math.abs(el.scrollLeft - pos) > 2) {
        pos = el.scrollLeft;
      } else if (!pausedRef.current && !reduce) {
        pos += (dt / 1000) * SPEED;
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", wrap);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    pausedRef.current = playing !== null;
  }, [playing]);

  const move = useCallback((direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const slide = el.querySelector("li");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    movingUntil.current = performance.now() + 900;
    el.scrollBy({
      left: direction * ((slide?.getBoundingClientRect().width ?? 560) + gap),
      behavior: reduce ? "auto" : "smooth",
    });
  }, []);

  return (
    <section data-bg="light" className="wrap section" aria-labelledby="video-guides-heading">
      <div className="flex items-end justify-between gap-4 md:gap-6">
        <div className="min-w-0">
          <h2 id="video-guides-heading" className="!mb-3 !text-[36px] md:!text-[clamp(26px,2.6vw,38px)] !leading-[1.1]">
            Watch and learn
          </h2>
          <p className="!m-0 max-w-xl !text-sm !leading-relaxed">Technical tests, events and reviews from people who use Kamdhenu Adhesive.</p>
        </div>
        <div className="flex shrink-0 gap-2 md:gap-3">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => move(d)}
              aria-label={d === -1 ? "Previous video" : "Next video"}
              className="grid size-10 place-items-center md:size-14 rounded-full border border-[var(--carbon)]/20 text-[var(--carbon)] transition-[background-color,color,transform] duration-200 hover:bg-[var(--carbon)] hover:text-white active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={d === -1 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Video guides"
        className="relative left-1/2 mt-10 w-screen -translate-x-1/2"
        onMouseEnter={() => hold(true)}
        onMouseLeave={() => hold(false)}
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        onTouchStart={() => hold(true)}
        onTouchEnd={() => hold(false)}
      >
        <ul
          ref={track}
          className="m-0 flex list-none gap-6 overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {Array.from({ length: COPIES }, (_, copy) =>
            VIDEOS.map((video, i) => (
              <Slide key={`${copy}-${video.id}`} video={video} index={i} copy={copy} playing={playing} onPlay={setPlaying} />
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
