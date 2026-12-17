import { MathUtils, Vector3 } from "three";
import { smootherStep } from "./journeyTimeline";
import { VAN } from "./journeyConfig";

export type CameraKey = {
  p: number;
  /** distance from the look-at target, metres */
  dist: number;
  /** elevation above the horizon, degrees */
  elev: number;
  /** horizontal angle from directly behind the van; negative = van's right side, degrees */
  az: number;
  /** look-at point ahead of the van centre, metres */
  ahead: number;
  /** look-at height above the road, metres */
  lookY: number;
  fov: number;
  /** lens shift as a fraction of the viewport width; positive pushes the scene to the right */
  shift: number;
};

type Layout = "desktop" | "mobile";

const key = (
  p: number,
  dist: number,
  elev: number,
  az: number,
  ahead: number,
  lookY: number,
  fov: number,
  shift: number,
): CameraKey => ({
  p,
  dist,
  elev,
  az,
  ahead,
  lookY,
  fov,
  shift,
});

// Starting values, refined by looking at the rendered frames (see journeyConfig for the stops).
export const CAMERA_KEYS: Record<Layout, CameraKey[]> = {
  desktop: [
    key(0, 15, 17, -114, 0.5, 1.15, 30, 0.23),
    key(0.05, 13.5, 15.5, -112, 0.4, 1.15, 30, 0.23),
    key(0.14, 12, 14.5, -108, 0, 1.2, 30, 0.23),
    key(0.23, 11.5, 14, -108, 0, 1.2, 30, 0.23),
    key(0.305, 22, 25, -80, 0.8, 1, 32, 0),
    key(0.38, 11.8, 14.5, -114, 0, 1.2, 30, -0.23),
    key(0.5, 11.4, 14, -114, 0, 1.2, 30, -0.23),
    key(0.57, 23, 26, -72, 1, 1, 32, 0),
    key(0.64, 12.8, 15, -110, 0, 1.2, 30, 0.23),
    key(0.74, 12.8, 15, -110, 0, 1.2, 30, 0.23),
    key(0.815, 22, 29, -34, 1.8, 1.4, 32, 0.09),
    key(0.89, 46, 23, 21, 2, 2, 32, 0.162),
    key(1, 49, 20, 25, 2, 2, 32, 0.162),
  ],
  mobile: [
    key(0, 18, 33, -119, 0, 1.45, 34, 0),
    key(0.05, 15, 28, -116, 0, 1.45, 34, 0),
    key(0.14, 13, 23, -115, 0, 1.55, 34, 0),
    key(0.23, 12, 19, -117, 0, 1.55, 34, 0),
    key(0.305, 16, 35, -78, 0.3, 1, 34, 0),
    key(0.38, 12, 20, -110, 0, 1.5, 34, 0),
    key(0.5, 11, 18, -105, 0, 1.5, 34, 0),
    key(0.57, 17, 36, -73, 0.3, 1, 34, 0),
    key(0.64, 13, 22, -116, 0, 1.6, 34, 0),
    key(0.74, 13, 22, -116, 0, 1.6, 34, 0),
    key(0.815, 20, 32, -30, 3, 1.8, 34, 0),
    key(0.89, 57, 26, 22, 2, 2, 34, 0),
    key(1, 60, 23, 26, 2, 2, 34, 0),
  ],
};

const FIELDS = [
  "dist",
  "elev",
  "az",
  "ahead",
  "lookY",
  "fov",
  "shift",
] as const;

export type CameraState = {
  dist: number;
  elev: number;
  az: number;
  ahead: number;
  lookY: number;
  fov: number;
  shift: number;
};

export function sampleKeys(
  keys: CameraKey[],
  progress: number,
  out: CameraState,
): CameraState {
  const p = MathUtils.clamp(progress, 0, 1);
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = smootherStep((p - a.p) / Math.max(1e-6, b.p - a.p));
  for (const f of FIELDS) out[f] = MathUtils.lerp(a[f], b[f], t);
  return out;
}

const f = new Vector3();
const l = new Vector3();
const UP = new Vector3(0, 1, 0);

/** Camera position and target around the van, relative to the smoothed heading. */
export function placeCamera(
  state: CameraState,
  rearAxle: Vector3,
  heading: Vector3,
  position: Vector3,
  target: Vector3,
) {
  f.copy(heading);
  l.crossVectors(UP, f).normalize();
  target.copy(rearAxle).addScaledVector(f, -VAN.rearAxleX + state.ahead);
  target.y = state.lookY;
  const az = MathUtils.degToRad(state.az);
  const el = MathUtils.degToRad(state.elev);
  const horizontal = Math.cos(el) * state.dist;
  position
    .copy(target)
    .addScaledVector(f, -Math.cos(az) * horizontal)
    .addScaledVector(l, Math.sin(az) * horizontal);
  position.y = target.y + Math.sin(el) * state.dist;
}
