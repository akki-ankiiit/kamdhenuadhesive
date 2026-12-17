"use client";
import React from "react";
import { HoverLink, U } from "./ui";
import { useModal } from "./ModalContext";
import { MENU, studio } from "./data";

export default function MenuModal() {
  const { open } = useModal();
  return (
    <div className={`modal menu${open === "menu" ? " show" : ""}`} data-modal-menu="mob">
      <div className="modal_c">
        <div className="modal_menu theme_on-dark" data-modal="container">
          <div className="modal_menu_t" />
          <div className="modal_menu_c">
            <div className="modal_menu_list" data-modal="list">
              {MENU.map((m, i) => (
                <React.Fragment key={m.href}>
                  {i > 0 && <div className="modal_menu_divider" />}
                  <HoverLink href={m.href} label={m.label} size="h2" data-modal-close="mob" />
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="modal_menu_b">
            <div className="l1 text-dark" data-modal-p="">
              ©
              <span className="year">{new Date().getFullYear()}</span>.
            </div>
            <div className="l1 text-dark" data-modal-p="">
              {studio.name} · {studio.location}
            </div>
            <div className="l1 text-dark" data-modal-p="">
              All rights reserved
            </div>
            <U n={8} />
          </div>
        </div>
      </div>
      <div className="modal_bg" data-modal-over="" />
    </div>
  );
}
