import { MathUtils } from "three";
import { JOURNEY } from "./journeyConfig";
export type Route = { entry: number; stops: number[] };

export const clamp01 = (v: number) => MathUtils.clamp(v, 0, 1);

export function smootherStep(t: number) {
  t = clamp01(t);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function travel(p: number, t0: number, t1: number, a: number, b: number) {
  return MathUtils.lerp(a, b, smootherStep((p - t0) / (t1 - t0)));
}

/** Normalised route position (0..1 along the driving lane) for a scroll progress. Zero velocity at every stop. */
export function getVanProgress(progress: number, route: Route) {
  const p = clamp01(progress);
  const [s1, s2, s3, home] = route.stops;
  const { entry } = route;
  if (p <= JOURNEY.leg1[0]) return entry;
  if (p <= JOURNEY.leg1[1])
    return travel(p, JOURNEY.leg1[0], JOURNEY.leg1[1], entry, s1);
  if (p <= JOURNEY.hold1[1]) return s1;
  if (p <= JOURNEY.leg2[1])
    return travel(p, JOURNEY.leg2[0], JOURNEY.leg2[1], s1, s2);
  if (p <= JOURNEY.hold2[1]) return s2;
  if (p <= JOURNEY.leg3[1])
    return travel(p, JOURNEY.leg3[0], JOURNEY.leg3[1], s2, s3);
  if (p <= JOURNEY.hold3[1]) return s3;
  if (p <= JOURNEY.leg4[1])
    return travel(p, JOURNEY.leg4[0], JOURNEY.leg4[1], s3, home);
  return home;
}

/** 0 → 1 window helper with a smooth ramp in and out. */
export function windowFade(
  p: number,
  [a, b]: [number, number],
  fadeIn = 0.02,
  fadeOut = 0.02,
) {
  const inn = smootherStep((p - a) / fadeIn);
  const out = 1 - smootherStep((p - (b - fadeOut)) / fadeOut);
  return Math.min(inn, out);
}
