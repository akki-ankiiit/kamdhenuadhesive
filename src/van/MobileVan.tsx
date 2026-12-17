import { existsSync } from "node:fs";
import path from "node:path";
import Presentation from "./Presentation";
import styles from "./van.module.css";

function asset(file: string) {
  return existsSync(path.join(process.cwd(), "public", file))
    ? file
    : undefined;
}
export default function MobileVan() {
  const photo = asset("/images/mobile-van.webp") ?? "/images/van-site.webp";
  return (
    <section
      data-bg="light"
      className={`wrap section ${styles.van}`}
      id="mobile-van"
      aria-label="Kamdhenu Mobile Van"
    >
      <div className={styles.intro}>
        <h2>
          We bring our expertise <em>to your site</em>
        </h2>
        <p>
          From product selection to on-site sampling and delivery, our mobile
          van brings Kamdhenu Adhesive closer to you.
        </p>
      </div>
      <Presentation
        photo={photo}
        model={asset("/models/mobile-van.glb")}
        interior={asset("/images/mobile-van-interior.webp")}
        sampling={asset("/images/mobile-van-sampling.webp")}
      />
    </section>
  );
}
