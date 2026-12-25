import { ZoomIn, ZoomOut } from "lucide-react";
import styles from "./FlipBook.module.css";

const LEVELS = [1, 1.5, 2, 2.5, 3];

export default function ZoomControls({ zoom, onZoom }: { zoom: number; onZoom: (zoom: number) => void }) {
  const at = LEVELS.indexOf(zoom);
  return (
    <div className={styles.zoom} role="group" aria-label="Zoom">
      <button
        type="button"
        className={styles.button}
        aria-label="Zoom out"
        disabled={at === 0}
        onClick={() => onZoom(LEVELS[at - 1])}
      >
        <ZoomOut />
      </button>
      <button
        type="button"
        className={styles.button}
        aria-label="Zoom in"
        disabled={at === LEVELS.length - 1}
        onClick={() => onZoom(LEVELS[at + 1])}
      >
        <ZoomIn />
      </button>
    </div>
  );
}
