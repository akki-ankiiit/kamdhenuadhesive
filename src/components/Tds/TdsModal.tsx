"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileText, X } from "lucide-react";
import { lockScroll } from "@/vani/animations/smoothScroll";
import FlipBook from "./FlipBook";
import styles from "./TdsModal.module.css";

export default function TdsButton({
  name,
  slug,
  src,
  pages,
}: {
  name: string;
  slug: string;
  src: string;
  pages: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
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
            aria-label={`${name} technical data sheet`}
          >
            <div className={styles.panel}>
              <header className={styles.bar}>
                <h3>{name} technical data sheet</h3>
                <div className={styles.actions}>
                  <a href={url} download={file} className={styles.download}>
                    <Download />
                    <span>Download</span>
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
              <FlipBook key={opened} name={name} pages={images} />
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
