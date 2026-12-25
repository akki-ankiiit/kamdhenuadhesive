"use client";
import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

type AnimatedNumberProps = {
  value: number;
  label: string;
  suffix?: string;
  pad?: boolean;
};

export default function AnimatedNumber({
  value,
  label,
  suffix,
  pad = false,
}: AnimatedNumberProps) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(nodeRef, { margin: "-80px", once: true });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const format = (current: number) => {
      const rounded = Math.round(current).toString();
      return pad ? rounded.padStart(2, "0") : rounded;
    };

    if (reduceMotion || !isInView) {
      node.textContent = format(value);
      return;
    }

    const controls = animate(0, value, {
      duration: 2.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (current) => {
        node.textContent = format(current);
      },
    });

    return () => controls.stop();
  }, [isInView, value, pad, reduceMotion]);

  return (
    <div className="flex flex-col gap-3">
      <div className="display-number flex items-baseline text-4xl md:text-6xl">
        <span ref={nodeRef}>{pad ? String(value).padStart(2, "0") : "0"}</span>
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </div>
      <p className="text-xs font-medium opacity-55 md:text-sm">
        {label}
      </p>
    </div>
  );
}
