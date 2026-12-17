"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { lockScroll } from "@/vani/animations/smoothScroll";
import { views, type TourCommand } from "./tourViews";
import styles from "./mobile-van.module.css";

const shortcuts: Record<string, TourCommand> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  "+": "in",
  "=": "in",
  "-": "out",
  "0": "reset",
};

// Promote the existing canvas into the browser's top layer without moving
// or recreating its WebGL context, then hand it back to ScrollTrigger.
export function useHomeTour(
  mode: "live" | "static",
  failed: boolean,
  ready: boolean,
  houseFailed: boolean,
) {
  const modal = useRef<HTMLDialogElement>(null);
  const commandRef = useRef<((action: TourCommand) => void) | null>(null);
  const [view, setView] = useState<number | null>(null);
  const open = view !== null;
  useEffect(() => {
    if (!open) return;
    const el = modal.current!;
    const unlock = lockScroll();
    el.showModal();
    return () => {
      el.close();
      unlock();
    };
  }, [open, mode]);
  const button =
    failed || houseFailed ? null : (
      <button
        type="button"
        className={styles.explore}
        aria-haspopup="dialog"
        onClick={() => setView(0)}
      >
        <Box size={18} aria-hidden />
        Explore in 3D
      </button>
    );
  const tour = open ? { view, commandRef } : null;
  const dialog = (children: ReactNode) => (
    <dialog
      ref={modal}
      data-lenis-prevent={open ? "" : undefined}
      className={styles.tour}
      data-static={mode === "static"}
      aria-label="3D home tour"
      aria-hidden={!open}
      onClose={() => {
        if (!modal.current?.open) setView(null);
      }}
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLSelectElement ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey
        )
          return;
        const action = shortcuts[e.key];
        if (action) {
          e.preventDefault();
          commandRef.current?.(action);
        }
      }}
    >
      <div className={styles.canvas} aria-hidden="true">
        {!failed && children}
      </div>
      {open && (
        <>
          <button
            type="button"
            className={styles.exit}
            aria-label="Close home tour"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          {!ready && !failed && !houseFailed && (
            <p role="status" className={styles.loading}>
              Loading home…
            </p>
          )}
          {failed || houseFailed ? (
            <p role="alert">
              The 3D view couldn’t load. Close the tour to see the still images.
            </p>
          ) : (
            <div className={styles.tools}>
              <div className={styles.dock}>
                <button
                  aria-label="Previous view"
                  onClick={() =>
                    setView((view + views.length - 1) % views.length)
                  }
                >
                  <ChevronLeft />
                </button>
                <select
                  aria-label="Choose a view"
                  value={view}
                  onChange={(e) => setView(Number(e.target.value))}
                >
                  {views.map((v, i) => (
                    <option key={v.name} value={i}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <button
                  aria-label="Next view"
                  onClick={() => setView((view + 1) % views.length)}
                >
                  <ChevronRight />
                </button>
                <button
                  aria-label="Zoom out"
                  title="Zoom out (−)"
                  onClick={() => commandRef.current?.("out")}
                >
                  <Minus />
                </button>
                <button
                  aria-label="Zoom in"
                  title="Zoom in (+)"
                  onClick={() => commandRef.current?.("in")}
                >
                  <Plus />
                </button>
                <button
                  aria-label="Reset view"
                  title="Reset view (0)"
                  onClick={() => commandRef.current?.("reset")}
                >
                  <RotateCcw />
                </button>
              </div>
              <span aria-live="polite" className="sr-only">
                {views[view].name}
              </span>
              <p>
                Drag or use arrow keys to{" "}
                {view === 0 ? "rotate" : "look around"} · Scroll or pinch to
                zoom
              </p>
            </div>
          )}
        </>
      )}
    </dialog>
  );
  return { tour, button, dialog };
}
