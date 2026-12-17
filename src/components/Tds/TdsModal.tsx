"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, X } from "lucide-react";
import styles from "./TdsModal.module.css";

export default function TdsButton({ name, src }: { name: string; src: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const url = encodeURI(src);
  const file = decodeURIComponent(src.split("/").pop() ?? "TDS.pdf");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const unlock = () => document.documentElement.classList.remove("tds-open");
    el.addEventListener("close", unlock);
    return () => {
      el.removeEventListener("close", unlock);
      unlock();
    };
  }, []);

  const open = () => {
    setOpened(true);
    document.documentElement.classList.add("tds-open");
    dialog.current?.showModal();
  };

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open}>
        <FileText />
        View TDS
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={`${name} technical data sheet`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className={styles.panel}>
          <header className={styles.bar}>
            <h3>{name} technical data sheet</h3>
            <div className={styles.actions}>
              <a href={url} download={file} className={styles.download}>
                <Download />
                <span>Download</span>
              </a>
              <button type="button" className={styles.close} aria-label="Close" onClick={() => dialog.current?.close()}>
                <X />
              </button>
            </div>
          </header>
          {opened && <iframe className={styles.frame} src={`${url}#view=FitH`} title={`${name} technical data sheet`} />}
        </div>
      </dialog>
    </>
  );
}
