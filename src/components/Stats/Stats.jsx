"use client";

import { useEffect, useRef, useState } from "react";

export const STATS = [
  { value: 753669, suffix: "+", label: "Tests performed" },
  { value: 916, suffix: "+", label: "Team members" },
  { value: 30, suffix: "+", label: "Years of innovation" },
  { value: 2, suffix: "", label: "Continents" },
];

export function CountUp({ value, suffix = "", duration = 1800 }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplay(value);
      return;
    }

    let raf;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export default function Stats() {
  return (
    <section data-bg="light" className="mx-auto w-full max-w-6xl px-5 py-6 md:px-10 md:py-8">
      <dl className="grid grid-cols-2 gap-x-3 gap-y-6 text-center md:gap-6 lg:grid-cols-4">
        {STATS.map((stat) => {
          return (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center px-3 py-2 md:px-6 md:py-4"
            >
              <dd className="display-number text-[clamp(32px,9vw,48px)] text-[var(--carbon)] md:text-6xl">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
              <dt className="mt-2 text-sm font-medium md:mt-4 md:text-base text-[var(--grey)]">{stat.label}</dt>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
