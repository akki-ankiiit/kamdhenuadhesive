"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "motion/react";
import BookVisit from "./BookVisit";
import styles from "./van.module.css";
const Vehicle = dynamic(() => import("./Vehicle"), { ssr: false });
const steps = [
  [
    "Schedule a call",
    "Tell us about your project and choose a convenient time to connect.",
  ],
  [
    "Experience on-site sampling",
    "Our technical expert visits your site, demonstrates the products and recommends the right solution.",
  ],
  [
    "Get your products delivered",
    "Confirm your selection and have your products delivered directly to your site.",
  ],
];
class ModelBoundary extends Component<{
  children: ReactNode;
  onFail: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
type Props = {
  model?: string;
  photo: string;
  interior?: string;
  sampling?: string;
};
export default function Presentation({
  model,
  photo,
  interior,
  sampling,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const near = useInView(root, { margin: "360px" });
  const reduced = useReducedMotion();
  const [position, set] = useState<number|null>(null);
  const progress = position ?? 0;
  const [supported, enable] = useState(false);
  const [loaded, ready] = useState(false);
  const [rigged, hinge] = useState(false);
  useEffect(() => {
    if (!near || reduced !== false) return;
    let stopped = false;
    let cleanup: (() => void) | undefined;
    async function init() {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (stopped) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(min-width: 1100px) and (min-height: 760px)", () => {
        if (model && navigator.hardwareConcurrency >= 4) {
          const gl = document.createElement("canvas").getContext("webgl2");
          if (gl) {
            gl.getExtension("WEBGL_lose_context")?.loseContext();
            enable(true);
          }
        }
        set(0);
        const state = { value: 0 };
        gsap.to(state, {
          value: 1,
          ease: "none",
          onUpdate: () => set(state.value),
          scrollTrigger: {
            trigger: root.current,
            start: "top 42%",
            end: "bottom 96%",
            scrub: 0.25,
          },
        });
        return () => {
          set(null);
          enable(false);
        };
      });
      cleanup = () => media.revert();
    }
    init();
    return () => {
      stopped = true;
      cleanup?.();
    };
  }, [near, reduced, model]);
  const active = Math.min(2, Math.floor(progress * 3));
  const showModel = model && supported && near && !reduced;
  const live = Boolean(showModel && loaded);
  const closeUp = active === 1 && (!live || !rigged);
  const secondary = interior || sampling || "/images/van-visit.webp";
  const arrival = 1 - Math.pow(1 - Math.min(progress * 3, 1), 3);
  return (
    <div ref={root} className={styles.sequence}>
      <div className={styles.stage}>
        <div className={styles.visual}>
          <Image
            src={photo}
            alt="Kamdhenu Adhesive mobile van at a residential construction site"
            fill
            sizes="(max-width: 760px) 100vw, 88vw"
            className={styles.exterior}
            style={{
              opacity: live ? 0 : 1,
              transform: `scale(${1.04 + 0.022 * Math.max(0, progress * 3 - 2)}) translateX(${(1 - arrival) * 1.9}%)`,
            }}
          />
          {showModel && (
            <ModelBoundary onFail={() => enable(false)}>
              <div className={styles.canvas} style={{ opacity: live ? 1 : 0 }}>
                <Vehicle
                  path={model}
                  progress={progress}
                  onLoad={ready}
                  onRig={hinge}
                />
              </div>
            </ModelBoundary>
          )}
          <Image
            src={secondary}
            alt=""
            fill
            sizes="88vw"
            className={styles.cutaway}
            style={{ opacity: closeUp ? 1 : 0 }}
          />
          {sampling && interior && (
            <Image
              src={sampling}
              alt=""
              fill
              sizes="88vw"
              className={styles.cutaway}
              style={{ opacity: progress > 0.54 && progress < 0.75 ? 1 : 0 }}
            />
          )}
        </div>
        <ol className={styles.steps}>
          {steps.map(([heading, copy], i) => (
            <li
              key={heading}
              aria-current={position!==null && i === active ? "step" : undefined}
            >
              <em>0{i + 1}</em>
              <h3>{heading}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
        <div className={styles.booking} data-reveal={position===null||active === 2}>
          <BookVisit />
        </div>
      </div>
    </div>
  );
}
