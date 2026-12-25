"use client";

import { useState } from "react";
import ZoomControls from "./ZoomControls";
import controls from "./FlipBook.module.css";
import styles from "./TdsModal.module.css";

export default function SheetList({ name, pages }: { name: string; pages: string[] }) {
  const [zoom, setZoom] = useState(1);
  return (
    <>
      <div className={styles.sheets} tabIndex={0} role="region" aria-label={`${name} pages`} data-lenis-prevent>
        {pages.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`${name} data sheet, page ${i + 1} of ${pages.length}`}
            style={{ width: `${zoom * 100}%` }}
          />
        ))}
      </div>
      <div className={controls.controls}>
        <p className={controls.count}>{pages.length} pages</p>
        <ZoomControls zoom={zoom} onZoom={setZoom} />
      </div>
    </>
  );
}
