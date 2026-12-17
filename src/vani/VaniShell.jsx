"use client";
import React, { useRef, useState } from "react";
import LoadingScreen from "./LoadingScreen";
import { usePathname } from "next/navigation";
import { useSiteMotion, usePageMotion } from "./reactMotion";
import { ModalProvider } from "./ModalContext";
import Header from "./Header";
import MenuModal from "./MenuModal";
import "./styles/vani.css";
import "./styles/lenis.css";
import "./styles/kamdhenu.css";

export default function VaniShell({ children }) {
  const wrapper = useRef(null);
  const main = useRef(null);
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  useSiteMotion(wrapper);
  usePageMotion(main, pathname);
  return (
    <ModalProvider>
      <div ref={wrapper} data-barba="wrapper" className="transition-wrapper">
        {loading && <LoadingScreen main={main} setLoading={setLoading} />}
        <main inert={loading} ref={main} data-barba-namespace={pathname} data-barba="container" className="transition-container">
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
