import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import { JOURNEY, VAN, WHEELBASE } from "./journeyConfig";
import type { Route } from "./journeyTimeline";
import { getVanProgress } from "./journeyTimeline";

export type VanPose = {
  /** rear axle centre, on the road surface */
  position: Vector3;
  /** yaw about +Y; the model nose points along +Z after correction */
  yaw: number;
  /** signed lane curvature, left turns positive (1/m) */
  curvature: number;
  steerLeft: number;
  steerRight: number;
  /** distance travelled by the rear axle since the entry point (m) */
  distance: number;
  /** metres per unit of scroll progress */
  speed: number;
  brake: number;
  u: number;
};

export function createPose(): VanPose {
  return {
    position: new Vector3(),
    yaw: 0,
    curvature: 0,
    steerLeft: 0,
    steerRight: 0,
    distance: 0,
    speed: 0,
    brake: 0,
    u: 0,
  };
}

const a = new Vector3();
const b = new Vector3();
const t0 = new Vector3();
const t1 = new Vector3();

/** Deterministic pose for a scroll progress: everything derives from the normalised lane position. */
export function createVehicleModel(drive: CatmullRomCurve3, route: Route) {
  const length = drive.getLength();
  const wheelbaseU = WHEELBASE / length;
  const clampU = (u: number) => MathUtils.clamp(u, 0, 1);
  const speedAt = (p: number) => {
    const e = 0.0015;
    return (
      ((getVanProgress(p + e, route) - getVanProgress(p - e, route)) /
        (2 * e)) *
      length
    );
  };

  const legs = [JOURNEY.leg1, JOURNEY.leg2, JOURNEY.leg3, JOURNEY.leg4];
  function pose(progress: number, out: VanPose = createPose()): VanPose {
    const u = getVanProgress(progress, route);
    out.u = u;
    drive.getPointAt(clampU(u), out.position);
    out.position.y = 0;

    // heading from the lane one wheelbase ahead of the rear axle
    drive.getPointAt(clampU(u + wheelbaseU), b);
    a.copy(b).sub(out.position);
    out.yaw = Math.atan2(a.x, a.z);

    // curvature from the tangents either side of the mid-wheelbase point
    const du = 1.2 / length;
    const mid = clampU(u + wheelbaseU * 0.5);
    drive.getTangentAt(clampU(mid - du), t0);
    drive.getTangentAt(clampU(mid + du), t1);
    const cross = t0.z * t1.x - t0.x * t1.z;
    out.curvature =
      Math.asin(MathUtils.clamp(cross, -1, 1)) / (2 * du * length);

    // Ackermann: the wheel on the inside of the bend turns further than the one outside
    const k = out.curvature;
    if (Math.abs(k) < 1e-5) {
      out.steerLeft = out.steerRight = 0;
    } else {
      const radius = 1 / Math.abs(k);
      const inner = Math.atan(
        WHEELBASE / Math.max(0.5, radius - VAN.trackWidth / 2),
      );
      const outer = Math.atan(WHEELBASE / (radius + VAN.trackWidth / 2));
      const sign = Math.sign(k);
      const clamp = (v: number) => MathUtils.clamp(v, 0, VAN.maxSteer);
      out.steerLeft = sign * clamp(k > 0 ? inner : outer);
      out.steerRight = sign * clamp(k > 0 ? outer : inner);
    }

    out.distance = (u - route.entry) * length;

    const driving = legs.some(([a, b]) => progress > a && progress < b);
    out.speed = driving ? speedAt(progress) : 0;
    out.brake =
      driving && speedAt(progress + 0.002) < out.speed
        ? Math.min(1, out.speed / 70)
        : 0;
    return out;
  }

  const w0 = new Vector3();
  const w1 = new Vector3();
  /** Heading averaged over +/- window metres, so the camera ignores small wiggles of the van. */
  function smoothForward(u: number, out: Vector3, window = 9) {
    const d = window / length;
    drive.getPointAt(clampU(u - d), w0);
    drive.getPointAt(clampU(u + d), w1);
    return out.copy(w1).sub(w0).setY(0).normalize();
  }

  return { pose, length, smoothForward };
}
