"use client";
import { useSyncExternalStore } from "react";
import SplashCursor from "./SplashCursor";

const query = "(hover: hover) and (pointer: fine)";
const subscribe = (update: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
};

export default function SiteCursor() {
  const desktop = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
  if (!desktop) return null;
  return (
    <SplashCursor
      colors={["#ffffff", "#f1ece0"]}
      rainbow={false}
      size={1}
      force={0.8}
      swirl={2.2}
      trail={0.8}
      clickSplash
      colorSpeed={1}
      intensity={0.8}
      momentum={0.8}
      shading={1}
      glow={0}
      quality="high"
      intro
      contained
      zIndex={2}
    />
  );
}
