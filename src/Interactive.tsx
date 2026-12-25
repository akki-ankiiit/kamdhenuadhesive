"use client";
import { useState, useEffect, useMemo, type ReactNode } from "react";
import BagCarousel3D from "./BagCarousel3D";
import TdsButton from "@/components/Tds/TdsModal";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import Link from "next/link";
import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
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
export function Documents({
  p,
  before,
  after,
}: {
  p: Product;
  before?: ReactNode;
  after?: ReactNode;
}) {
  return (
    <div className="related">
      {before}
      {p.tds ? (
        <TdsButton name={p.name} src={p.tds} />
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
      {after}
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
function Range({ items }: { items: Product[] }) {
  const [index, set] = useState(0);
  const [fallback, fail] = useState(false);
  const [ready, setReady] = useState(false);
  const n = items.length;
  const p = items[index];
  const change = (by: number) => set((i) => (i + by + n) % n);
  const sources = useMemo(
    () =>
      items.map((x) => ({
        model: bagModels[x.slug],
        scale: x.slug === "grout" ? 0.78 : 1,
        image: `/images/products/${x.slug}.webp`,
      })),
    [items],
  );
  return (
    <div
      className="range"
      data-asset-pending={!ready && !fallback ? 'catalogue' : undefined}
      role="region"
      aria-roledescription="carousel"
      aria-label="Product catalogue"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          change(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="rangeStage">
        {(fallback || !ready) && (
          <Image
            unoptimized
            key={p.slug}
            src={`/images/products/${p.slug}.webp`}
            width={400}
            height={480}
            alt={p.name}
          />
        )}
        {!fallback && (
          <BagCarousel3D
            onReady={() => setReady(true)}
            sources={sources}
            activeIndex={index}
            onSelect={set}
            onError={() => fail(true)}
            label={`${p.name} — drag to rotate the range`}
          />
        )}
      </div>
      <div key={p.slug} className="rangeInfo">
        <h3 aria-live="polite">
          <Link href={"/products/" + p.slug}>{p.title}</Link>
        </h3>
        <p>{p.tagline}</p>
        <Documents
          p={p}
          before={
            n > 1 && (
              <button
                className="rangeStep"
                aria-label="Previous product"
                onClick={() => change(-1)}
              >
                <ArrowLeft />
              </button>
            )
          }
          after={
            n > 1 && (
              <button
                className="rangeStep"
                aria-label="Next product"
                onClick={() => change(1)}
              >
                <ArrowRight />
              </button>
            )
          }
        />
      </div>
    </div>
  );
}
export function Catalogue() {
  return (
    <section data-bg="light" className="wrap section catalogue" id="products">
      <div className="catalogueHead">
        <h2>Our Product Range</h2>
        <p>Explore adhesives and grouts for your tiles, stone and surfaces.</p>
      </div>
      <Range items={products} />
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
      <h2>Made for every application</h2>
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
      <h2>Frequently asked questions</h2>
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
      <h2>From the people who build</h2>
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
    <section data-bg="light" className="wrap section">
      <TiltedGridHero
        images={[1, 2, 3, 4, 5, 6].map((n) => ({
          src: `/images/home/tile-${n}.webp`,
          alt: "Video thumbnail",
        }))}
        speed={5}
        tileHeight={29}
        axis={57}
        curve={70}
        className="h-[640px] w-full"
      >
        <div className="relative z-10 flex h-full flex-col items-center px-6 py-12 text-center md:py-14">
          <div>
            <h2 className="text-balance text-[clamp(38px,5.4vw,76px)] leading-[1.02] tracking-[-0.02em]">
              See it <em>in action</em>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-(--grey) md:text-xl">
              Watch Kamdhenu on site, plus independent guides to tile
              installation and testing.
            </p>
          </div>
        </div>
      </TiltedGridHero>
    </section>
  );
}
