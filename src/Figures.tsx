"use client";
import {
  Loupe,
  Terrain,
  Sieve,
  Plot,
  Turntable,
  Hub,
} from "@lucasmarkes/hairline/react";
import { useInView } from "motion/react";
import { useRef } from "react";
export default function Figures({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const view = useInView(ref, { margin: "160px" });
  const Drawing = [Turntable, Hub, Terrain, Sieve, Loupe, Plot][index];
  return (
    <div className="diagram" ref={ref}>
      {view && <Drawing theme="light" />}
    </div>
  );
}
