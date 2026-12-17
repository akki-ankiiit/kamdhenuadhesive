"use client";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NavItem, SmartLink } from "./ui";
import { NAV, SITE } from "./data";
import { useModal } from "./ModalContext";
import { IcoMenu } from "./icons";
import KamdhenuLogo from "./KamdhenuLogo";

function useIndiaTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: SITE.timezone }).format(
      new Date(),
    );
  const [t, setT] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Header() {
  const time = useIndiaTime();
  const { open } = useModal();
  const pathname = usePathname();
  const home = pathname === "/";
  const menuOpen = open === "menu";
  const theme = home ? "theme_on-color" : "theme_on-light";
  const header = (
    <header className={`header ${theme}`} data-header="">
      <div className="header_c">
        <div className="grid">
          <div className="header_menu" hover-nav-item-trigger="" data-modal-menu-btn="mob">
            <div className="ico-24 text-dark">
              <div className="ico w-embed" data-ico-menu="">
                <IcoMenu />
              </div>
            </div>
            <div className={`header_menu_label${menuOpen ? "" : " is-active"}`}>
              <NavItem href="#" label="Menu" />
            </div>
            <div className={`header_menu_label${menuOpen ? " is-active" : ""}`}>
              <NavItem href="#" label="Close" />
            </div>
          </div>
          <nav className="header_nav">
            {NAV.map((n) => (
              <NavItem key={n.href} href={n.href} label={n.label} />
            ))}
          </nav>
          <div className="header_logo">
            <SmartLink className="logo_lenval w-inline-block" data-header-logo="" href={home ? "#hero" : "/"}>
              <div className="logo w-embed">
                <KamdhenuLogo />
              </div>
            </SmartLink>
          </div>
          <div className="header_cta">
            <div className="l1-list">
              <div className="l1 text-dark" data-current-time="" suppressHydrationWarning>
                {time}
              </div>
              <div className="l1 text-dark">India</div>
            </div>
            <div className="b-desk">
              <div className="nav-cta" hover-nav-cta="">
                <div className="nav-cta_ico" hover="dot-1">
                  <div className="nav-cta_ico_dot" />
                </div>
                <NavItem href="/contact" label="Contact us" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
  return home ? <div className="theme_on-color">{header}</div> : header;
}
