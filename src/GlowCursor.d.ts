import type {
  ComponentType,
  CSSProperties,
  HTMLAttributes,
  ReactNode,
} from "react";

export interface GlowCursorProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "color"
> {
  color?: string;
  secondaryColor?: string;
  intensity?: number;
  trailWidth?: number;
  linger?: number;
  glow?: number;
  hotspot?: number;
  followSpeed?: number;
  grain?: number;
  clickBurst?: boolean;
  quality?: "low" | "medium" | "high";
  theme?: "dark" | "light";
  blendMode?: CSSProperties["mixBlendMode"];
  maxDevicePixelRatio?: number;
  enabled?: boolean;
  children?: ReactNode;
}

declare const GlowCursor: ComponentType<GlowCursorProps>;
export default GlowCursor;
