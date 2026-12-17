"use client";
import Link from "next/link";
import PaperFlowHero from "./PaperFlowHero";
import AnimatedNumber from "./AnimatedNumber";

const images = [
  "/images/kamdhenu/01.webp",
  "/images/kamdhenu/02.webp",
  "/images/kamdhenu/03.webp",
  "/images/kamdhenu/04.webp",
  "/images/kamdhenu/05.webp",
  "/images/kamdhenu/06.webp",
  "/images/kamdhenu/07.webp",
  "/images/kamdhenu/08.webp",
  "/images/kamdhenu/09.webp",
  "/images/kamdhenu/10.webp",
  "/images/kamdhenu/11.webp",
  "/images/kamdhenu/12.webp",
  "/images/kamdhenu/13.webp",
  "/images/kamdhenu/14.webp",
  "/images/kamdhenu/15.webp",
  "/images/kamdhenu/16.webp",
  "/images/kamdhenu/17.webp",
  "/images/kamdhenu/18.webp",
  "/images/kamdhenu/19.webp",
  "/images/kamdhenu/20.webp",
  "/images/kamdhenu/21.webp",
  "/images/kamdhenu/22.webp",
  "/images/kamdhenu/23.webp",
  "/images/kamdhenu/24.webp",
  "/images/kamdhenu/25.webp",
  "/images/kamdhenu/26.webp",
  "/images/kamdhenu/27.webp",
  "/images/kamdhenu/28.webp",
  "/images/kamdhenu/29.webp",
  "/images/kamdhenu/30.webp",
  "/images/kamdhenu/31.webp",
  "/images/kamdhenu/32.webp",
  "/images/kamdhenu/33.webp",
  "/images/kamdhenu/34.webp",
  "/images/kamdhenu/35.webp",
  "/images/kamdhenu/36.webp",
  "/images/kamdhenu/37.webp",
  "/images/kamdhenu/38.webp",
  "/images/kamdhenu/39.webp",
  "/images/kamdhenu/40.webp",
  "/images/kamdhenu/41.webp",
  "/images/kamdhenu/42.webp",
  "/images/kamdhenu/43.webp",
  "/images/kamdhenu/44.webp",
  "/images/kamdhenu/45.webp",
  "/images/kamdhenu/46.webp",
  "/images/kamdhenu/47.webp",
  "/images/kamdhenu/48.webp",
  "/images/kamdhenu/49.webp",
  "/images/kamdhenu/50.webp",
  "/images/kamdhenu/51.webp",
  "/images/kamdhenu/52.webp",
  "/images/kamdhenu/53.webp",
  "/images/kamdhenu/54.webp",
  "/images/kamdhenu/55.webp",
  "/images/kamdhenu/56.webp",
  "/images/kamdhenu/57.webp",
  "/images/kamdhenu/58.webp",
  "/images/kamdhenu/59.webp",
  "/images/kamdhenu/60.webp",
];

const stats = [
  { value: 26, label: "Years of Experience", suffix: "+" },
  { value: 2000, label: "Established" },
  { value: 6, label: "Product Categories", pad: true },
];

const aside = (
  <div className="pointer-events-auto flex max-w-xl flex-col gap-5 md:gap-8">
    <h2 className="text-[clamp(34px,5.2vw,84px)] leading-[0.98] tracking-[-0.03em] text-[var(--carbon)]">
      Built to hold.
      <br />
      Trusted to <em>last.</em>
    </h2>
    <p className="hidden max-w-md text-base leading-relaxed md:block">
      For over two decades, Kamdhenu has made tile adhesives, grouts and epoxy
      systems that perform on real job sites. Every batch is tested before it
      leaves our plant, so your tiles stay firmly in place for years.
    </p>
    <div className="hidden grid-cols-3 gap-6 border-y border-[var(--carbon)]/10 py-6 text-[var(--carbon)] md:grid">
      {stats.map((s) => (
        <AnimatedNumber
          key={s.label}
          value={s.value}
          label={s.label}
          pad={s.pad}
          suffix={s.suffix}
        />
      ))}
    </div>
    <Link
      href="/contact"
      className="btn orange w-fit !rounded-full !px-8 shadow-[0_10px_24px_-8px_rgba(201,67,29,0.55)] transition-[transform,box-shadow,background-color] duration-200 hover:bg-[#b23a18] hover:shadow-[0_14px_28px_-8px_rgba(201,67,29,0.65)]"
    >
      Contact us
    </Link>
  </div>
);

export default function WhyKC() {
  return <PaperFlowHero atlasSrc="/images/why-gallery.webp" images={images} aside={aside} background="#f8f8f5" />;
}
