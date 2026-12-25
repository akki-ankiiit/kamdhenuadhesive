"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
const Layers = dynamic(() => import("./Layers"), { ssr: false });
const stages = [
  [
    "Tile slabs",
    "The visible surface takes foot traffic. Check tile flatness and the layout of cut edges before fixing.",
  ],
  [
    "Grout joints",
    "Grout fills the narrow spaces between tiles. Joint width and depth determine how much material you need.",
  ],
  [
    "Adhesive bed",
    "A notched trowel forms parallel ridges. Pressing the tile across them helps close gaps beneath the slab.",
  ],
  [
    "Prepared substrate",
    "A clean, level surface gives the adhesive consistent contact. Correct high spots and depressions before tiling.",
  ],
  [
    "Concrete base",
    "The supporting base carries the installation. Assess cracks, moisture and movement before preparing the surface.",
  ],
];
export default function Science() {
  const root = useRef<HTMLElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const nearby = useInView(root, { margin: "300px" });
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  const [opened, setOpened] = useState(0);
  useEffect(() => {
    if (!nearby || reduced !== false || live) return;
    if (
      navigator.hardwareConcurrency < 4 ||
      !document.createElement("canvas").getContext("webgl2")
    )
      return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLive(true);
  }, [nearby, reduced, live]);
  // Each stage opens as it passes the middle of the screen, and stays open.
  useEffect(() => {
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpened(stages.length);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.62;
      let count = 0;
      items.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < line) count = i + 1;
      });
      setOpened((prev) => (prev === count ? prev : count));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);
  const open = manual ?? opened > 0;
  const toggle = () => setManual(!open);
  return (
    <section ref={root} data-bg="dark" data-cursor="dark" className="science">
      <div className="wrap">
        <header className="scienceHead">
          <p className="scienceKicker">Inside every installation</p>
          <h2>The science behind <em>the bond</em></h2>
          <p className="scienceLead">
            Every tiled floor is a stack of five layers, each doing one job.
            Scroll to open them, one by one.
          </p>
        </header>
        <div className="scienceBody">
          <div className="scienceStage">
            <div
              className="model"
              role="button"
              tabIndex={0}
              aria-pressed={open}
              aria-label={
                (open ? "Assemble" : "Separate") +
                " the layers: four slabs with grout between them, over adhesive, a prepared surface and a concrete base"
              }
              onClick={toggle}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle();
                }
              }}
            >
              {live && nearby ? (
                <Layers open={open} />
              ) : (
                <Image fill src="/layers.svg" alt="" />
              )}
            </div>
            <p className="scienceHint" aria-live="polite">
              {open ? "Click the model to assemble it" : "Click the model to separate the layers"}
            </p>
          </div>
          <ol className="stages">
            {stages.map(([title, text], i) => (
              <li
                key={title}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className={
                  (i < opened ? "isOpen" : "") + (i === opened - 1 ? " isCurrent" : "")
                }
              >
                <div className="stageHead">
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                </div>
                <div className="stageBody">
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
