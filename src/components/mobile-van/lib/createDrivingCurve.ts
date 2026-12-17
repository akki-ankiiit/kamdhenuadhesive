import { CatmullRomCurve3, Vector3 } from "three";
import { HOUSE, ROAD } from "./journeyConfig";

const UP = new Vector3(0, 1, 0);

export function createRoadCurve() {
  const curve = new CatmullRomCurve3(
    ROAD.points.map((p) => new Vector3(...p)),
    false,
    "centripetal",
  );
  curve.arcLengthDivisions = 4000;
  curve.updateArcLengths();
  return curve;
}

export type RoadSampler = {
  /** length of the whole route, including the lane across the house plaza */
  length: number;
  /** length of the asphalt: the road stops at the plaza edge */
  roadLength: number;
  extension: number;
  /** distance from route start, may be negative or beyond length (straight extension) */
  at(
    distance: number,
    out?: { p: Vector3; t: Vector3 },
  ): { p: Vector3; t: Vector3 };
};

export function createRoadSampler(
  curve: CatmullRomCurve3,
  extension = ROAD.extension,
): RoadSampler {
  const length = curve.getLength();
  // the asphalt ends where the centre line reaches the plaza edge
  let lo = length * 0.8,
    hi = length;
  for (let i = 0; i < 36; i++) {
    const mid = (lo + hi) / 2;
    if (curve.getPointAt(mid / length).z > HOUSE.plazaFrontZ) lo = mid;
    else hi = mid;
  }
  const roadLength = hi;
  const startP = curve.getPointAt(0);
  const startT = curve.getTangentAt(0).setY(0).normalize();
  const endP = curve.getPointAt(1);
  const endT = curve.getTangentAt(1).setY(0).normalize();
  return {
    length,
    roadLength,
    extension,
    at(distance, out) {
      const r = out ?? { p: new Vector3(), t: new Vector3() };
      if (distance < 0) {
        r.p.copy(startP).addScaledVector(startT, distance);
        r.t.copy(startT);
      } else if (distance > length) {
        r.p.copy(endP).addScaledVector(endT, distance - length);
        r.t.copy(endT);
      } else {
        const u = distance / length;
        curve.getPointAt(u, r.p);
        curve.getTangentAt(u, r.t);
        r.t.y = 0;
        r.t.normalize();
      }
      r.p.y = 0;
      return r;
    },
  };
}

/** Left vector for a horizontal forward vector (travel direction), right-handed, Y up. */
export function leftOf(forward: Vector3, out = new Vector3()) {
  return out.crossVectors(UP, forward).normalize();
}

/**
 * The lane the van follows: the road centre offset to the left of travel, resampled by arc length.
 * Built from the centre line at fixed steps so it stays smooth through bends.
 */
export function createDrivingCurve(
  sampler: RoadSampler,
  offset: number = ROAD.laneOffset,
) {
  const pts: Vector3[] = [];
  const step = 1.5;
  const n = Math.ceil(sampler.length / step);
  const tmp = { p: new Vector3(), t: new Vector3() };
  const left = new Vector3();
  for (let i = 0; i <= n; i++) {
    const d = Math.min(sampler.length, i * step);
    sampler.at(d, tmp);
    leftOf(tmp.t, left);
    pts.push(tmp.p.clone().addScaledVector(left, offset));
  }
  const curve = new CatmullRomCurve3(pts, false, "centripetal");
  curve.arcLengthDivisions = 4000;
  curve.updateArcLengths();
  return curve;
}
