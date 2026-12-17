"use client";
import React, { useRef } from "react";
import { usePathname } from "next/navigation";
import { useSiteMotion, usePageMotion } from "./reactMotion";
import { ModalProvider } from "./ModalContext";
import Preloader from "./Preloader";
import Header from "./Header";
import MenuModal from "./MenuModal";
import "./styles/vani.css";
import "./styles/lenis.css";
import "./styles/kamdhenu.css";

/** Wrapper for the Vani preloader / header / menu. Page content sits between them untouched. */
export default function VaniShell({ children }) {
  const wrapper = useRef(null);
  const main = useRef(null);
  const pathname = usePathname();
  useSiteMotion(wrapper);
  usePageMotion(main, pathname);
  return (
    <ModalProvider>
      <div ref={wrapper} data-barba="wrapper" className="transition-wrapper">
        <div className="vx">
          <Preloader />
        </div>
        <main ref={main} data-barba-namespace={pathname} data-barba="container" className="transition-container">
          <div className="vx">
            <Header />
          </div>
          {children}
          <div className="vx">
            <MenuModal />
          </div>
        </main>
      </div>
    </ModalProvider>
  );
}
