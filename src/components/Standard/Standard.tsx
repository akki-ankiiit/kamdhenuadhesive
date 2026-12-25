"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { applications, products } from "@/content";
import styles from "./Standard.module.css";

const photos: Record<string, [string, string]> = {
  flooring: ["kamdhenu/58", "Daylight reflected in a polished living room floor"],
  walls: ["kamdhenu/56", "Blue bathroom wall tiles beside a stone shower"],
  facades: ["cladding", "Pale stone cladding on a contemporary house"],
  stone: ["kamdhenu/48", "Stone staircase with contrasting dark treads"],
  slabs: ["kamdhenu/26", "Large veined slabs behind a reception desk"],
  joints: ["kc/tile-spacers", "A gloved hand adjusting spacers between floor tiles"],
};

export default function Standard() {
  const [selection, select] = useState({ slug: applications[0].slug, expanded: true, animate: false });

  return (
    <section id="applications" data-bg="light" aria-labelledby="surface-title"
      className={styles.guide} data-animate={selection.animate}>
      <div className="wrap">
        <div className={styles.masthead}>
          <h2 className={styles.heading} id="surface-title">
            The right bond<br />for <em>every surface.</em>
          </h2>
        </div>
        <div className={styles.layout}>
          <figure className={styles.gallery}>
            {applications.map(({ slug }) => {
              const [src, alt] = photos[slug];
              return (
                <Image key={slug} src={`/images/${src}.webp`} alt={alt} fill
                  aria-hidden={selection.slug !== slug}
                  sizes="(max-width: 800px) 94vw, (max-width: 1600px) 46vw, 740px" />
              );
            })}
          </figure>
          <div className={styles.list}>
            {applications.map(({ slug, name, text, ids }) => {
              const open = selection.slug === slug && selection.expanded;
              return (
                <div key={slug} className={styles.row}>
                  <h3>
                    <button type="button" aria-controls={`guide-${slug}`} aria-expanded={open}
                      onClick={(event) => select({ slug, expanded: !open, animate: event.detail !== 0 })}>
                      {name}
                      <span className={styles.toggle} aria-hidden="true" />
                    </button>
                  </h3>
                  <div className={styles.panel} id={`guide-${slug}`} aria-hidden={!open} inert={!open}>
                    <div>
                      <p className={styles.tip}>{text}</p>
                      <div className={styles.links}>
                        {products.filter((product) => ids.includes(product.slug)).map((product) => (
                          <Link key={product.slug} href={`/calculator?product=${product.slug}`}
                            aria-label={`${product.title} coverage calculator`}>
                            {product.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
