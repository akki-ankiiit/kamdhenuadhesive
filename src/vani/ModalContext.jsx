"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { lockScroll } from "./animations/smoothScroll";

const ModalContext = createContext({ open: null, setOpen: () => {} });
export const useModal = () => useContext(ModalContext);

/**
 * Open/close state for the mobile menu. Triggers use event delegation on the original data attributes:
 *   [data-modal-menu-btn] toggles the menu   [data-modal-close] closes   Escape also closes
 */
export function ModalProvider({ children }) {
  const [open, setOpen] = useState(null);
  const pathname = usePathname();

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      const t = e.target.closest("[data-modal-menu-btn], [data-modal-close]");
      if (!t) return;
      if (t.hasAttribute("data-modal-menu-btn")) {
        e.preventDefault();
        setOpen((o) => (o === "menu" ? null : "menu"));
      } else if (t.closest("[data-modal-menu]") || t.hasAttribute("data-modal-close")) {
        setOpen(null);
      }
    };
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) return lockScroll();
  }, [open]);

  return <ModalContext.Provider value={{ open, setOpen }}>{children}</ModalContext.Provider>;
}
