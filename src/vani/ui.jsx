"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { scrollTo } from "./animations/smoothScroll";

const cx = (...a) => a.filter(Boolean).join(" ");

function useCurrent(href) {
  const pathname = usePathname();
  const internal = typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
  return internal && (pathname.replace(/\/$/, "") || "/") === (href.replace(/\/$/, "") || "/");
}

// '#' is inert, '/x' is client-side, others are native.
export function SmartLink({ href = "#", className, children, current, ...rest }) {
  const isCurrent = useCurrent(href);
  const extra = isCurrent ? { "aria-current": "page" } : {};
  const pathname = usePathname();
  const cls = cx(className, isCurrent && current && "w--current");
  if (href.startsWith("/") && !href.startsWith("//")) {
    const [path, hash] = href.split("#");
    const sameSection = hash && (path || "/") === (pathname || "/");
    const onClick = (e) => {
      rest.onClick?.(e);
      if (!sameSection || e.defaultPrevented) return;
      const el = document.getElementById(hash);
      if (!el) return;
      e.preventDefault();
      const inMenu = !!e.currentTarget.closest("[data-modal-menu]");
      setTimeout(() => scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) }), inMenu ? 350 : 0);
    };
    return (
      <Link href={href} className={cls} {...extra} {...rest} onClick={onClick}>
        {children}
      </Link>
    );
  }
  const onClick =
    href === "#"
      ? (e) => {
          e.preventDefault();
          rest.onClick?.(e);
        }
      : rest.onClick;
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

/** a.nav-item: single text label. The rolling hover duplicate is created at runtime. */
export function NavItem({ href = "#", label, className, ...rest }) {
  return (
    <SmartLink href={href} className={cx("nav-item w-inline-block", className)} hover-nav-item="" {...rest}>
      <div className="nav-item_label">
        <div className="nav-item_label_text">
          <div className="l1" hover="text">
            {label}
          </div>
        </div>
      </div>
    </SmartLink>
  );
}

/** a.link: large text link with an underline that fills on hover. */
export function HoverLink({ href = "#", label, size = "h2", className, ...rest }) {
  return (
    <SmartLink href={href} current className={cx("link w-inline-block", className)} hover-link="" {...rest}>
      <div className="link_label">
        <div className={size}>{label}</div>
      </div>
      <div className="link_line">
        <div className="link_line_fill" hover="line" />
      </div>
    </SmartLink>
  );
}

export function Line({ shape, variant, wv, className }) {
  return (
    <div
      className={cx(`line-${shape}`, wv && `w-variant-${wv}`, className)}
      {...{ [`data-wf--line-${shape}--variant`]: variant }}
    />
  );
}

/** Vertical spacer: .u-N maps to the --_units---u-N design token. */
export function U({ n, className }) {
  return <div className={cx(`u-${n}`, className)} />;
}

export function Img({ file, srcSetFiles, sizes, alt = "", ...rest }) {
  const srcSet = srcSetFiles ? srcSetFiles.map(([f, w]) => `${f} ${w}w`).join(", ") : undefined;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={file} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={alt} {...rest} />;
}

/**
 * <video> that plays while visible and pauses off-screen.
 */
export function Video({ src, portraitSrc, av1Src, sources, poster, className, ...rest }) {
  const ref = useRef(null);
  const [reducedMotion, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!src) return;
    // Fetch once: the browser can report canplaythrough before a remote MP4
    // has finished downloading. A local blob also keeps the first loop seamless.
    const video = ref.current;
    const controller = new AbortController();
    const { signal } = controller;
    let url;
    const variant = portraitSrc && matchMedia('(max-aspect-ratio: 3/4)').matches
      ? portraitSrc
      : av1Src && video.canPlayType('video/mp4; codecs="av01.0.08M.08"') ? av1Src : src;
    const load = (path) => fetch(path, { signal }).then(response => {
      if (!response.ok) throw new Error(`Video unavailable: ${response.status}`);
      return response.blob();
    });
    load(variant).catch(error => {
      if (signal.aborted || variant === src) throw error;
      return load(src);
    }).then(blob => {
      if (signal.aborted) return;
      url = URL.createObjectURL(blob);
      video.src = url;
      if (video.preload === 'none') setReady(true);
    }).catch(() => {
      if (!signal.aborted) setReady(true); // Keep the poster on failure.
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, portraitSrc, av1Src]);
  useEffect(() => {
    const v = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(motion.matches);
    if (!v || !("IntersectionObserver" in window)) return;
    let visible = false;
    const main = v.closest('main');
    const update = () => {
      const preload = motion.matches ? (poster ? "none" : "metadata") : rest.preload || "auto";
      if (v.preload !== preload) {
        v.preload = preload;
        if (motion.matches) v.load();
      }
      v.autoplay = !motion.matches && Boolean(rest.autoPlay);
      if (visible && !motion.matches && !main?.inert && v.readyState >= 1) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        update();
      },
      { threshold: 0.01 },
    );
    io.observe(v);
    v.addEventListener('loadedmetadata', update);
    const observer = new MutationObserver(update);
    if (main) observer.observe(main, { attributes: true, attributeFilter: ['inert'] });
    motion.addEventListener("change", update);
    return () => {
      io.disconnect();
      v.removeEventListener('loadedmetadata', update);
      observer.disconnect();
      motion.removeEventListener("change", update);
      v.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <video
      ref={ref}
      className={className}
      playsInline
      muted
      loop
      poster={poster}
      data-asset-pending={src && !ready ? 'video' : undefined}
      onLoadedMetadata={() => setReady(true)}
      onError={() => setReady(true)}
      {...rest}
      autoPlay={!reducedMotion && rest.autoPlay}
      preload={reducedMotion ? (poster ? "none" : "metadata") : rest.preload}
    >
      {sources?.map(([s, type]) => (
        <source key={s} src={s} type={type} />
      ))}
    </video>
  );
}
