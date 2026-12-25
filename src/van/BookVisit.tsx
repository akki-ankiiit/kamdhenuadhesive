"use client";
import { lockScroll } from "@/vani/animations/smoothScroll";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  fields,
  keys,
  limits,
  validate,
  indiaNow,
  type Errors,
} from "./booking";
import styles from "./van.module.css";

export default function BookVisit() {
  const unlock = useRef<(() => void) | null>(null);
  useEffect(() => () => unlock.current?.(), []);
  const drawer = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<
    "editing" | "loading" | "error" | "success"
  >("editing");
  const [errors, setErrors] = useState<Errors>({});
  const [today, setToday] = useState("");
  const busy = status === "loading";
  function open() {
    if (status === "success") setStatus("editing");
    setToday(indiaNow().slice(0, 10));
    drawer.current?.showModal();
    unlock.current ??= lockScroll();
    drawer.current?.scrollTo(0, 0);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    function showErrors(errors: Errors) {
      setErrors(errors);
      setStatus("editing");
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
      );
    }
    const { data, errors } = validate(Object.fromEntries(new FormData(form)));
    if (Object.keys(errors).length) {
      showErrors(errors);
      return;
    }
    setErrors({});
    setStatus("loading");
    try {
      const response = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.status === 422 && result.errors) {
        showErrors(result.errors);
        return;
      }
      if (!response.ok || result.received !== true) throw Error();
      setStatus("success");
      requestAnimationFrame(() =>
        drawer.current?.querySelector<HTMLElement>("[role=status]")?.focus(),
      );
    } catch {
      setStatus("error");
    }
  }
  return (
    <>
      <button className="btn orange" aria-haspopup="dialog" onClick={open}>
        Book a site visit
      </button>
      <dialog
        aria-labelledby="visit-title"
        data-lenis-prevent=""
        onClose={() => {
          unlock.current?.();
          unlock.current = null;
        }}
        ref={drawer}
        className={styles.drawer}
        onClick={(e) => {
          if (
            e.clientX < e.currentTarget.getBoundingClientRect().left &&
            e.detail > 0
          )
            e.currentTarget.close();
        }}
      >
        <div className={styles.drawerTop}>
          <h2 id="visit-title">Book a <em>site visit</em></h2>
          <button
            type="button"
            aria-label="Close booking"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
        </div>
        {status === "success" ? (
          <div className={styles.confirmation} tabIndex={-1} role="status">
            Thank you. Our team will contact you to confirm your visit.
          </div>
        ) : (
          <form onSubmit={submit} noValidate aria-busy={busy}>
            <p>All fields are required. Times are in IST.</p>
            <fieldset disabled={busy}>
              {keys.map((key) => {
                const common = {
                  id: `visit-${key}`,
                  name: key,
                  required: true,
                  maxLength: limits[key],
                  "aria-invalid": !!errors[key],
                  "aria-describedby": errors[key] ? `error-${key}` : undefined,
                  onChange: () => {
                    if (errors[key])
                      setErrors((prev) => ({ ...prev, [key]: undefined }));
                    if (status === "error") setStatus("editing");
                  },
                };
                return (
                  <div
                    key={key}
                    className={
                      ["fullName", "location", "requirements"].includes(key)
                        ? styles.full
                        : undefined
                    }
                  >
                    <label htmlFor={common.id}>{fields[key]}</label>
                    {key === "requirements" ? (
                      <textarea {...common} rows={4} />
                    ) : (
                      <input
                        {...common}
                        type={
                          key === "mobile"
                            ? "tel"
                            : key === "date" || key === "time"
                              ? key
                              : "text"
                        }
                        min={key === "date" ? today : undefined}
                        autoComplete={
                          {
                            fullName: "name",
                            mobile: "tel",
                            city: "address-level2",
                            location: "street-address",
                            date: "off",
                            time: "off",
                          }[key]
                        }
                      />
                    )}
                    {errors[key] && (
                      <span id={`error-${key}`}>{errors[key]}</span>
                    )}
                  </div>
                );
              })}
            </fieldset>
            {status === "error" && (
              <p role="alert">
                We couldn’t confirm receipt. Please try again or call{" "}
                <a href="tel:+919770733667">+91 97707 33667</a>.
              </p>
            )}
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "Sending request…" : "Request a site visit"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
