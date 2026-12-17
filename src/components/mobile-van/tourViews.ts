// Local coordinates relative to the supplied house, in metres. Interior views
// look around a fixed eye point so dragging cannot take you through walls.
export const views = [
  { name: "Exterior" },
  { name: "Living room", eye: [-1.45, 1.74, 3.42], look: [-3.35, 1.23, 0.25] },
  { name: "Kitchen", eye: [1.05, 1.78, 0.6], look: [4.85, 1.25, -2.05] },
  { name: "Guest bedroom", eye: [-7.12, 5.03, 0.2], look: [-8.8, 4.42, -2.47] },
  { name: "Twin bedroom", eye: [8.36, 5.12, -0.25], look: [8.36, 4.55, -2.48] },
  { name: "Pool terrace", eye: [-2.9, 1.74, 10.65], look: [4, 1.3, 5.3] },
] as const;

export type TourCommand =
  "in" | "out" | "left" | "right" | "up" | "down" | "reset";
export type Tour = {
  view: number;
  commandRef: React.RefObject<((action: TourCommand) => void) | null>;
};
