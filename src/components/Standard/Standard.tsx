"use client";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { applications } from "@/content";
import HoverRevealList, { type HoverRevealItem } from "./HoverRevealList";

const items: HoverRevealItem[] = applications.map(({ name, slug, alt, text }) => ({
  name,
  image: `/images/applications/${slug}.webp`,
  alt,
  desc: text,
  href: "/calculator",
}));

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Standard() {
  return (
    <section id="applications" data-bg="light" className="bg-[var(--warm)] pt-12 pb-0 text-[var(--carbon)] md:pt-16 md:pb-0">
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-8 xl:px-[72px]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal delay={0.06}>
              <h2
                className="text-balance leading-[1.08] tracking-[-0.02em]"
                style={{ fontSize: "clamp(28px, 3.3vw, 46px)" }}
              >
                The right bond for
                <br />
                <em className="text-[var(--rust)]">every surface.</em>
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal delay={0.12}>
              <p className="text-sm leading-relaxed text-[var(--grey)] lg:pb-0.5">
                A bathroom wall and an outdoor facade call for different adhesives. Choose an application to see what
                to check on site and which Kamdhenu adhesives or grouts to consider.
              </p>
            </Reveal>
          </div>
        </div>
        <Reveal delay={0.1}>
          <div className="mt-8 h-[780px] md:mt-10 md:h-[620px]">
            <HoverRevealList
              eyebrow=""
              items={items}
              background="#f8f8f5"
              foreground="#17191d"
              accent="#c9431d"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
