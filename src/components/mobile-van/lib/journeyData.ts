import { Vector3 } from "three";
import { HOUSE, JOURNEY } from "./journeyConfig";

import {
  createDrivingCurve,
  createRoadCurve,
  createRoadSampler,
  leftOf,
} from "./createDrivingCurve";
import { createVehicleModel } from "./vehiclePhysics";

export type StopFrame = {
  /** driving-lane point at the stop (the van's rear axle) */
  position: Vector3;
  forward: Vector3;
  left: Vector3;
  /** yaw so that local +Z follows the road and local +X points to the road's left */
  yaw: number;
  u: number;
};

let cache: ReturnType<typeof build> | null = null;

function build() {
  const roadCurve = createRoadCurve();
  const sampler = createRoadSampler(roadCurve);
  const drive = createDrivingCurve(sampler);

  const length = drive.getLength();
  // the house stop: rear axle a little inside the plaza edge, found along the straight final run
  const parkZ = HOUSE.plazaFrontZ - HOUSE.parkInsideEdge;
  let lo = 0.8;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (drive.getPointAt(mid).z > parkZ) lo = mid;
    else hi = mid;
  }
  const route = {
    entry: JOURNEY.entryMetres / length,
    stops: [...JOURNEY.stopMetres.map((m) => m / length), (lo + hi) / 2],
  };
  const vehicle = createVehicleModel(drive, route);
  const stops: StopFrame[] = route.stops.map((u) => {
    const position = drive.getPointAt(u);
    const forward = drive.getTangentAt(u).setY(0).normalize();
    const left = leftOf(forward);
    return {
      position,
      forward,
      left,
      yaw: Math.atan2(forward.x, forward.z),
      u,
    };
  });
  return { roadCurve, sampler, drive, vehicle, stops };
}

/** Curves are built once and shared by the road, the vehicle, the camera and the roadside scenery. */
export function getJourneyData() {
  return (cache ??= build());
}
