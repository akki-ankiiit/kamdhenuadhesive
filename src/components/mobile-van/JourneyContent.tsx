"use client";
import { forwardRef } from "react";
import BookVisit from "@/van/BookVisit";
import { STEPS } from "./lib/journeyConfig";
import styles from "./mobile-van.module.css";

/** Semantic text layer. The scroll controller writes opacity / transforms straight onto these nodes. */
const JourneyContent = forwardRef<
  HTMLDivElement,
  { tourButton: React.ReactNode }
>(function JourneyContent({ tourButton }, ref) {
  return (
    <div ref={ref} className={styles.copy}>
      <div className={styles.intro} data-intro>
        <h2>
          <span className={styles.mask}>
            <span data-line>
              From our doorstep <em>to yours</em>
            </span>
          </span>
        </h2>
        <p data-line>
          Schedule a visit, experience our products and get them delivered to
          your site.
        </p>
      </div>
      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li
            key={step.n}
            className={styles.step}
            data-step={i}
            data-side={i === 1 ? "right" : "left"}
            aria-hidden="true"
            inert
          >
            <span className={styles.number} data-line>
              {step.n}
            </span>
            <h3 className={styles.mask}>
              <span data-line>{step.title}</span>
            </h3>
            <p data-line>{step.copy}</p>
            {i === STEPS.length - 1 && (
              <div className={styles.cta} data-cta>
                <BookVisit />
                {tourButton}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
});
export default JourneyContent;
