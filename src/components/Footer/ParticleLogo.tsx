"use client";

import { useEffect, useRef } from "react";

const WIDTH = 1519,
  HEIGHT = 397,
  COUNT = 10000;
const TAU = Math.PI * 2;
const tones = Array.from(
  { length: 12 },
  (_, i) =>
    `rgb(255 ${Math.round(255 - (165 * i) / 11)} ${Math.round(255 - (201 * i) / 11)})`,
);

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// For a flat, single-colour SVG each opaque pixel represents equal surface area.
function sampleLogo(image: HTMLImageElement) {
  const mask = document.createElement("canvas");
  mask.width = WIDTH;
  mask.height = HEIGHT;
  const ctx = mask.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
  const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
  const surface: number[] = [];
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    if (pixels[i * 4 + 3] >= 128) surface.push(i);
  }
  if (!surface.length) return;
  const rand = mulberry32(7);
  const dots = Array.from({ length: COUNT }, (_, i) => {
    const pixel = surface[Math.floor(rand() * surface.length)];
    return {
      u: ((pixel % WIDTH) + rand()) / WIDTH,
      v: (Math.floor(pixel / WIDTH) + rand()) / HEIGHT,
      seed: ((i * 9301 + 49297) % 233280) / 233280,
      depth: 0.45 + (((i * 233 + 97) % 1000) / 1000) * 0.9,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    };
  });
  return { dots, area: surface.length };
}

export default function ParticleLogo() {
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = mark.current!;
    const image = root.querySelector("img")!;
    const canvas = root.querySelector("canvas")!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const media = matchMedia(
      "(prefers-reduced-motion: no-preference)",
    );
    const pointer = { active: false, x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let sample: ReturnType<typeof sampleLogo>;
    type Dot = NonNullable<typeof sample>["dots"][number];
    const groups = tones.map((): Dot[] => []);
    let visible = false,
      frame = 0,
      last = 0,
      dotSize = 0;

    const draw = (now: number) => {
      if (!sample) return;
      const frames = last ? Math.min(3, (now - last) * 0.06) : 1;
      last = now;
      const follow = 1 - Math.pow(0.78, frames);
      const chase = 1 - Math.pow(0.82, frames);
      pointer.smoothX += (pointer.x - pointer.smoothX) * chase;
      pointer.smoothY += (pointer.y - pointer.smoothY) * chase;
      for (const group of groups) group.length = 0;
      for (const p of sample.dots) {
        let bx = p.targetX;
        let by = p.targetY;
        if (pointer.active) {
          const dx = bx - pointer.smoothX,
            dy = by - pointer.smoothY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 70) {
            const force = (1 - distance / 70) ** 2 * 55 * (0.35 + p.depth);
            const angle =
              Math.atan2(dy, dx) * 0.35 + p.seed * TAU * 0.65 + p.seed * 9;
            bx += Math.cos(angle) * force;
            by += Math.sin(angle) * force;
          }
        }
        p.x += (bx - p.x) * follow;
        p.y += (by - p.y) * follow;
        const heat = (Math.hypot(p.x - p.targetX, p.y - p.targetY) - 3) / 60;
        groups[
          Math.round(Math.max(0, Math.min(1, heat)) * (tones.length - 1))
        ].push(p);
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      groups.forEach((group, i) => {
        if (!group.length) return;
        ctx.fillStyle = tones[i];
        ctx.beginPath();
        for (const p of group) {
          const r = (dotSize * (0.75 + (0.5 + p.seed) * 0.45)) / 2;
          ctx.moveTo(p.x + r, p.y);
          ctx.arc(p.x, p.y, r, 0, TAU);
        }
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };

    const layout = () => {
      cancelAnimationFrame(frame);
      pointer.active = false;
      last = 0;
      if (
        !visible ||
        !media.matches ||
        !image.naturalWidth ||
        !root.clientWidth
      ) {
        delete root.dataset.ready;
        canvas.width = 0;
        return;
      }
      sample ??= sampleLogo(image);
      if (!sample) return;
      const dpr = Math.min(devicePixelRatio, 2);
      const w = root.clientWidth,
        h = root.clientHeight;
      const padX = (canvas.clientWidth - w) / 2,
        padY = (canvas.clientHeight - h) / 2;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dotSize = Math.min(
        2.2,
        Math.max(0.9, ((Math.sqrt(sample.area / COUNT) * w) / WIDTH) * 0.55),
      );
      for (const p of sample.dots) {
        p.x = p.targetX = p.u * w + padX;
        p.y = p.targetY = p.v * h + padY;
      }
      draw(performance.now());
      root.dataset.ready = "";
    };
    const move = (event: PointerEvent) => {
      if (!media.matches) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x =
        ((event.clientX - rect.left) * canvas.clientWidth) / rect.width;
      pointer.y =
        ((event.clientY - rect.top) * canvas.clientHeight) / rect.height;
      if (!pointer.active) {
        pointer.smoothX = pointer.x;
        pointer.smoothY = pointer.y;
        pointer.active = true;
      }
    };
    const leave = () => {
      pointer.active = false;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      layout();
    });
    const resize = new ResizeObserver(layout);
    observer.observe(root);
    resize.observe(root);
    image.addEventListener("load", layout);
    media.addEventListener("change", layout);
    root.addEventListener("pointerenter", move);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerup", leave);
    root.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      image.removeEventListener("load", layout);
      media.removeEventListener("change", layout);
      root.removeEventListener("pointerenter", move);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerup", leave);
      root.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);

  return (
    <div className="footer-mark" ref={mark}>
      <img
        src="/images/logo-white.svg"
        alt="Kamdhenu Adhesive"
        width={WIDTH}
        height={HEIGHT}
        loading="lazy"
      />
      <canvas aria-hidden="true" />
    </div>
  );
}
