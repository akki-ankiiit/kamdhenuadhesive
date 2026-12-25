"use client";
import { useState, useEffect, type ReactNode } from "react";
import Pack3D from "./Pack3D";
import TdsButton from "@/components/Tds/TdsModal";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Calculator,
  FileText,
  Plus,
} from "lucide-react";
import {
  products,
  type Product,
  applications,
  stories,
  faqs,
} from "./content";
import { Controls } from "./Home";

export function Related({ ids }: { ids: string[] }) {
  return (
    <div className="related">
      {products
        .filter((p) => ids.includes(p.slug))
        .map((p) => (
          <Link key={p.slug} href={"/products/" + p.slug}>
            {p.name}
            <ArrowUpRight />
          </Link>
        ))}
    </div>
  );
}
export function Documents({ p, className = "related productDocuments" }: { p: Product; className?: string }) {
  return (
    <div className={className}>
      {p.tds ? (
        <TdsButton name={p.name} slug={p.slug} src={p.tds} pages={p.tdsPages ?? 0} flat={p.tdsFlat} />
      ) : (
        <a
          href={`mailto:support@patcorn.in?subject=${encodeURIComponent("Technical data sheet request: " + p.name)}`}
        >
          <FileText />
          Request TDS
        </a>
      )}
      <Link href={"/calculator?product=" + p.slug}>
        <Calculator />
        Calculator
      </Link>
    </div>
  );
}
function Rail({
  items,
  label,
  mode,
}: {
  items: ReactNode[];
  label: string;
  mode: string;
}) {
  const reduced = useReducedMotion();
  const [ref, api] = useEmblaCarousel({
    align: "start",
    loop: false,
    containScroll: "trimSnaps",
    duration: reduced ? 0 : 26,
  });
  const [pos, set] = useState([0, items.length]);
  useEffect(() => {
    if (!api) return;
    const update = () =>
      set([api.selectedScrollSnap(), api.scrollSnapList().length]);
    api.on("select", update).on("reInit", update);
    update();
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);
  function change(by: number) {
    api?.scrollTo(
      (pos[0] + by + pos[1]) % pos[1],
      !!reduced || document.body.classList.contains("keyboard"),
    );
  }
  return (
    <div
      className={"rail " + mode}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          change(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div ref={ref} className="viewport">
        <div className="track">
          {items.map((item, i) => (
            <div className="item" key={i}>
              {item}
            </div>
          ))}
        </div>
      </div>
      {pos[1] > 1 && <Controls index={pos[0]} total={pos[1]} change={change} />}
    </div>
  );
}
const bagModels: Record<string, string> = {
  k40: "/models/web/k40.glb",
  k50: "/models/web/k50.glb",
  k60: "/models/web/k60.glb",
  k70: "/models/web/k70.glb",
  k80: "/models/web/k80.glb",
  k90: "/models/web/k90.glb",
  "kamdhenu-x": "/models/web/kamdhenu-x.glb",
  infinia: "/models/web/infinia.glb",
  grout: "/models/web/grout.glb",
  crystalx: "/models/web/crystalx.glb",
  shinex: "/models/web/shinex.glb",
};
function PackCard({ p }: { p: Product }) {
  return (
    <li className="packCard">
      <h3>
        <Link href={"/products/" + p.slug}>{p.name}</Link>
      </h3>
      <p>{p.tagline}</p>
      <Pack3D
        model={bagModels[p.slug]}
        image={`/images/products/${p.slug}.webp`}
        name={p.name}
      />
      <Documents p={p} className="packActions" />
    </li>
  );
}
export function Catalogue() {
  return (
    <section data-bg="light" className="wrap section catalogue" id="products">
      <h2>
        Our Product <em>Range</em>
      </h2>
      <ul className="packGrid">
        {products.map((p) => (
          <PackCard key={p.slug} p={p} />
        ))}
      </ul>
    </section>
  );
}
function Row({
  title,
  open,
  toggle,
  children,
}: {
  title: string;
  open: boolean;
  toggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="row">
      <button aria-expanded={open} onClick={toggle}>
        {title}
        <Plus />
      </button>
      <div className="answer" inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}
export function Applications({ type }: { type?: string }) {
  const [index, set] = useState(() => Math.max(0, applications.findIndex((a) => a.slug === type)));
  return (
    <section data-bg="light" className="wrap section">
      <h2>Made for <em>every application</em></h2>
      <div className="split">
        <div>
          {applications.map((a, i) => (
            <Row
              key={a.name}
              title={a.name}
              open={i === index}
              toggle={() => set(index === i ? -1 : i)}
            >
              <p>{a.text}</p>
              <Related ids={a.ids} />
            </Row>
          ))}
        </div>
        <div className="visual">
          {applications.map((a, i) => (
            <Image
              key={a.name}
              fill
              src={`/images/applications/${a.slug}.webp`}
              alt={a.alt}
              sizes="(max-width:800px) 100vw, 50vw"
              style={{ opacity: i === Math.max(index, 0) ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
export function FAQ() {
  const [open, set] = useState<number[]>([]);
  return (
    <section data-bg="light" id="faq" className="wrap section faq">
      <h2>Frequently asked <em>questions</em></h2>
      <div className="faqList">
        {faqs.map(([q, a], i) => (
          <Row
            key={q}
            title={q}
            open={open.includes(i)}
            toggle={() =>
              set((o) =>
                o.includes(i) ? o.filter((j) => j !== i) : [...o, i],
              )
            }
          >
            <p>{a}</p>
          </Row>
        ))}
      </div>
    </section>
  );
}
export function Testimonials() {
  return stories.length ? (
    <section data-bg="light" className="wrap section">
      <h2>From the people <em>who build</em></h2>
      <Rail
        mode="stories"
        label="Customer stories"
        items={stories.map((s) => (
          <div className="split" key={s.name}>
            <Image width={640} height={520} alt={s.name} src={s.photo} />
            <blockquote>
              <em>“{s.quote}”</em>
              <p>
                {s.name}, {s.role}
              </p>
            </blockquote>
          </div>
        ))}
      />
    </section>
  ) : null;
}
export function Videos() {
  return (
    <section data-bg="light" className="wrap section inAction">
      <div className="catalogueHead">
        <h2>
          See it <em>in action</em>
        </h2>
        <p>
          From mixing adhesive to levelling tiles, see how installers work on site.
        </p>
      </div>
      <TiltedGridHero
        images={[
          { src: "/images/kamdhenu/10.webp", alt: "Mixing tile adhesive in a bucket" },
          { src: "/images/kamdhenu/04.webp", alt: "Combing adhesive with a notched trowel" },
          { src: "/images/kamdhenu/08.webp", alt: "Lowering a floor slab with suction handles" },
          { src: "/images/kamdhenu/23.webp", alt: "Spreading adhesive on a wall" },
          { src: "/images/kamdhenu/28.webp", alt: "Fitting a stone stair tread" },
          { src: "/images/kamdhenu/15.webp", alt: "Checking floor tiles with a spirit level" },
        ]}
        speed={5}
        tileHeight={56}
        axis={50}
        curve={70}
        className="h-[200px] w-full md:h-[340px]"
      />
    </section>
  );
}
