"use client";
import {
  Component,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useInView } from "motion/react";
const motionQuery = "(prefers-reduced-motion: reduce)";
const noSubscription = () => () => {};
function listenMotion(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
function useReducedMotion() {
  return useSyncExternalStore(
    listenMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
}
import { products, statistics } from "./content";
const CountUp = dynamic(() => import("./CountUp"));
const Viewer = dynamic(() => import("./Viewer"), { ssr: false });
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="logo">
      <Image
        src={light ? "/images/logo-white.svg" : "/images/logo.svg"}
        width={176}
        height={46}
        unoptimized
        alt="Kamdhenu Adhesive"
        preload
      />
    </Link>
  );
}
export function Controls({
  index,
  total,
  change,
}: {
  index: number;
  total: number;
  change: (by: number) => void;
}) {
  return (
    <div className="controls">
      <button aria-label="Previous slide" onClick={() => change(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label="Next slide" onClick={() => change(1)}>
        <ArrowRight />
      </button>
      <span aria-live="polite">
        {String(index + 1).padStart(2, "0")}{" "}
        <span>/ &nbsp;{String(total).padStart(2, "0")}</span>
      </span>
    </div>
  );
}
class ViewerBoundary extends Component<{
  children: ReactNode;
  onFailure: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Pack({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const [ready, set] = useState(false);
  const [rotation, turn] = useState(0);
  const [failed, fail] = useState(false);
  const [enabled, enable] = useState(false);
  // Touch devices cannot hover to initialise the viewer before the first drag.
  const touch = useSyncExternalStore(noSubscription, () => matchMedia('(hover: none)').matches, () => false);
  const live = (enabled || touch) && visible && !reduced && !failed;
  return (
    <div
      className="pack"
      ref={ref}
      onPointerEnter={() => enable(true)}
      onFocus={() => enable(true)}
    >
      <Image
        src={`/images/products/${slug}.webp`}
        alt={products.find((p) => p.slug === slug)!.name}
        fill
        sizes="(max-width: 760px) 60vw, 34vw"
        loading="eager"
        style={{ opacity: live && ready ? 0 : 1 }}
      />
      {!reduced && !failed && (
        <button
          aria-label="Rotate packaging with left and right arrows or drag"
          className="turn"
          onClick={(e) => {
            enable(true);
            if (e.detail === 0) turn((a) => a + Math.PI / 2);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              turn((a) => a + ((e.key === "ArrowLeft" ? -1 : 1) * Math.PI) / 6);
            }
          }}
        >
          {live && (
            <ViewerBoundary onFailure={() => fail(true)}>
              <Viewer
                key={slug}
                path={`/models/web/${slug}.glb`}
                rotation={rotation - 0.32}
                onReady={set}
              />
            </ViewerBoundary>
          )}
        </button>
      )}
    </div>
  );
}
export function Stats() {
  const reduced = useReducedMotion();
  const approved = statistics.filter((s) => s.value !== null);
  return approved.length ? (
    <dl className="wrap stats">
      {approved.map(({ label, value, suffix }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {reduced ? (
              value
            ) : (
              <CountUp to={value!} duration={1.6} separator="," />
            )}
            {suffix}
          </dd>
        </div>
      ))}
    </dl>
  ) : null;
}
