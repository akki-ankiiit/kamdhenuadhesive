"use client";
import "./Footer.css";
import Link from "next/link";
import { products, resources } from "@/content";

import dynamic from "next/dynamic";
import ParticleLogo from "./ParticleLogo";

const Galaxy = dynamic(() => import("@/components/ui/Galaxy"), { ssr: false });

type FooterLink = { label: string; href: string; external?: boolean };
type Column = { title: string; href?: string; links: FooterLink[] };

const COLUMNS: Column[] = [
  {
    title: "Products",
    href: "/#products",
    links: products.map((p) => ({ label: p.name, href: "/products/" + p.slug })),
  },
  {
    title: "Solutions",
    href: "/#applications",
    links: [
      { label: "Applications", href: "/#applications" },
      { label: "Case studies", href: "/case-studies" },
      { label: "Coverage calculator", href: "/calculator" },
      {
        label: "Dealer enquiry",
        href: "mailto:support@patcorn.in?subject=Kamdhenu%20dealer%20enquiry",
        external: true,
      },
    ],
  },
  {
    title: "Resources",
    links: resources.map(([label, href]) => ({ label, href })),
  },
  {
    title: "Company",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "Kamdhenu Group", href: "https://www.kamdhenulimited.com/", external: true },
    ],
  },
  {
    title: "Follow",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/company/kamdhenu-adhesive/", external: true },
      { label: "Instagram", href: "https://www.instagram.com/kamdhenu_limited_official/", external: true },
      { label: "Facebook", href: "https://www.facebook.com/kamdhenulimited", external: true },
      { label: "YouTube", href: "https://www.youtube.com/channel/UCHMt1f4gVR2Dt3nabqrscHQ", external: true },
    ],
  },
];

function A({ item, className }: { item: FooterLink; className?: string }) {
  return item.external ? (
    <a className={className} href={item.href}>
      {item.label}
    </a>
  ) : (
    <Link className={className} href={item.href}>
      {item.label}
    </Link>
  );
}

export default function Footer() {
  const scrollTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });

  return (
    <footer className="kx-footer" data-bg="dark">
      <div className="footer-galaxy" aria-hidden="true">
        <Galaxy
          density={1}
          glowIntensity={0.3}
          flareIntensity={1}
          starSpeed={0.5}
          mouseRepulsion
          clickWarp
          hueShift={140}
          saturation={0}
          starSize={1}
          twinkleIntensity={0.3}
          speed={1}
          rotationSpeed={0.1}
          layers={4}
          direction="forward"
          repulsionStrength={2}
          mouseInteraction
          intro
          lightMode={false}
        />
      </div>
      <div className="footer-inner">
        <div className="footer-lead">
          <div className="footer-lead-copy">
            <h2 className="footer-statement">Engineered to bond, protect and last</h2>
          </div>
          <div className="footer-lead-side">
            <div className="footer-actions">
              <Link className="footer-cta" href="/contact">
                Talk to our team
              </Link>
              <Link className="footer-ghost" href="/#products">
                Explore products
              </Link>
            </div>
          </div>
        </div>

        <nav className="footer-directory" aria-label="Footer navigation">
          {COLUMNS.map(({ title, href, links }) => (
            <div className="footer-col" key={title}>
              <h3 className="footer-heading">
                {href ? <Link href={href}>{title}</Link> : <span>{title}</span>}
              </h3>
              <ul>
                {links.map((item) => (
                  <li key={item.label}>
                    <A className="footer-link" item={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="footer-logo">
          <ParticleLogo />
        </div>

        <address className="footer-address">
          <span className="footer-heading">Visit us</span>
          <a
            className="footer-link"
            href="https://www.google.com/maps/search/?api=1&query=Office+No.+A42+Sector+2+Premisin+Kamal+Vihar+Rd+Lalpur+Raipur+Chhattisgarh+492015"
          >
            Office No. A42, Sector 2, 3rd Floor, Premisin, Kamal Vihar Rd, near Jainam Park, Lalpur, Raipur,
            Chhattisgarh 492015
          </a>
        </address>

        <div className="footer-base">
          <div className="footer-base-brand">
            <p>© {new Date().getFullYear()} Kamdhenu Adhesive. All rights reserved.</p>
          </div>
          <span />
          <button type="button" className="footer-top" onClick={scrollTop}>
            Back to top
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
