"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, X } from "lucide-react";
import { lockScroll } from "@/vani/animations/smoothScroll";
import FlipBook from "./FlipBook";
import SheetList from "./SheetList";
import styles from "./TdsModal.module.css";

export default function TdsButton({
  name,
  slug,
  src,
  pages,
  flat = false,
}: {
  name: string;
  slug: string;
  src: string;
  pages: number;
  flat?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const unlock = useRef<(() => void) | null>(null);
  // Counts openings, so each one starts again at the cover.
  const [opened, setOpened] = useState(0);
  const images = useMemo(
    () =>
      Array.from(
        { length: pages },
        (_, i) => `/documents/tds/${slug}/${i + 1}.webp`,
      ),
    [pages, slug],
  );
  const url = encodeURI(src);
  const file = decodeURIComponent(src.split("/").pop() ?? "TDS.pdf");

  useEffect(() => {
    const el = dialog.current;
    if (!opened || !el) return;
    const release = () => {
      unlock.current?.();
      unlock.current = null;
    };
    el.addEventListener("close", release);
    unlock.current ??= lockScroll();
    if (!el.open) el.showModal();
    return () => {
      el.removeEventListener("close", release);
      release();
    };
  }, [opened]);

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpened((n) => n + 1)}
      >
        <FileText />
        View TDS
      </button>
      {opened > 0 &&
        createPortal(
          <dialog
            ref={dialog}
            className={styles.dialog}
            data-flat={flat || undefined}
            aria-label={`${name} technical data sheet`}
            onPointerDown={(e) => {
              pressedOutside.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              if (pressedOutside.current && e.target === e.currentTarget) e.currentTarget.close();
            }}
          >
            <div className={styles.panel}>
              <header className={styles.bar}>
                <h3>
                  {name}
                  <span>Technical data sheet</span>
                </h3>
                <div className={styles.actions}>
                  <a
                    href={url}
                    download={file}
                    className={styles.download}
                    aria-label="Download PDF"
                    title="Download PDF"
                  >
                    <Download />
                  </a>
                  <button
                    type="button"
                    className={styles.close}
                    aria-label="Close"
                    onClick={() => dialog.current?.close()}
                  >
                    <X />
                  </button>
                </div>
              </header>
              {flat ? (
                <SheetList key={opened} name={name} pages={images} />
              ) : (
                <FlipBook key={opened} name={name} pages={images} />
              )}
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
