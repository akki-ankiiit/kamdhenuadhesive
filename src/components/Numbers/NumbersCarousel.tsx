"use client";

import { WarpCarousel, WARP_CAROUSEL_CARDS, type WarpCard } from "@/components/ui/warp-carousel";
import { products } from "@/content";

const [slider, , ring, wave] = WARP_CAROUSEL_CARDS;

const cards: WarpCard[] = [
  { ...slider, title: "Years of\nexperience", image: "/images/applications/flooring.webp", value: "26", unit: "+", footer: "In tile and marble work", labels: ["Started", "Today"] },
  { ...ring, title: "Working\nsince", image: "/images/applications/stone.webp", value: "2000", unit: undefined, footer: "Two generations of craft" },
  { ...wave, title: "Products\nin the range", image: "/images/applications/walls.webp", value: String(products.length), footer: "Adhesives, grouts and epoxy" },
  { ...slider, title: "Areas of\nexpertise", image: "/images/applications/facades.webp", value: "6", unit: undefined, detail: "none", footer: "From floors to facades" },
];

export default function NumbersCarousel() {
  return (
    <section data-bg="light" className="wrap section" aria-labelledby="numbers-heading">
      <h2 id="numbers-heading">Kamdhenu <em>in numbers</em></h2>
      <p>Decades of site experience behind every bag.</p>
      <div className="mt-10 h-[560px] overflow-hidden rounded-2xl">
        <WarpCarousel cards={cards} background="#f8f8f5" ariaLabel="Kamdhenu in numbers" style={{ height: "100%" }} />
      </div>
    </section>
  );
}
