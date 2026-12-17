/* eslint-disable react-hooks/immutability -- imperative three.js scene objects are mutated by design */
"use client";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector3, Fog } from "three";
import {
  CAMERA_KEYS,
  placeCamera,
  sampleKeys,
  type CameraState,
} from "./lib/cameraTimeline";
import { smootherStep } from "./lib/journeyTimeline";
import { getJourneyData } from "./lib/journeyData";
import type { VanPose } from "./lib/vehiclePhysics";

const heading = new Vector3();
const position = new Vector3();
const target = new Vector3();

/** Deterministic camera: pure function of scroll progress and the van's lane position. */
export default function CameraRig({
  progress,
  poseRef,
  layout,
  debugCamera,
}: {
  progress: React.RefObject<{ progress: number }>;
  poseRef: React.RefObject<VanPose>;
  layout: "desktop" | "mobile";
  debugCamera?: React.RefObject<{ position: Vector3; target: Vector3 }>;
}) {
  const { camera, size } = useThree();
  const state = useRef<CameraState>({
    dist: 0,
    elev: 0,
    az: 0,
    ahead: 0,
    lookY: 0,
    fov: 30,
    shift: 0,
  });
  useFrame(({ scene }) => {
    const { vehicle } = getJourneyData();
    const p = progress.current.progress;
    const s = sampleKeys(CAMERA_KEYS[layout], p, state.current);
    const pose = poseRef.current;
    vehicle.smoothForward(pose.u, heading, 5);
    const aspect = size.width / size.height;
    s.dist *= Math.max(1, (layout === "mobile" ? 0.8 : 1.55) / aspect);
    const arrival = smootherStep((p - 0.815) / 0.075);
    const approach = smootherStep((p - 0.74) / 0.09);
    if (scene.fog instanceof Fog) {
      scene.fog.near = 15 + approach * 65;
      scene.fog.far = 58 + approach * 77;
    }
    if (layout === "desktop") {
      s.shift *= 1 - 0.14 * (1 - arrival);
      s.dist *= 1 + arrival * Math.max(0, 1.6 - aspect) * 0.25;
    }
    placeCamera(s, pose.position, heading, position, target);
    // Pan from the left-hand driveway to the centre of the front elevation.
    position.x += arrival * 9.3;
    target.x += arrival * 9.3;
    if (
      process.env.NODE_ENV === "development" &&
      debugCamera &&
      location.search.includes("vanTop=1")
    ) {
      // development only: look straight down at the van to inspect the road geometry
      target.copy(pose.position);
      position.set(pose.position.x, 34, pose.position.z + 0.01);
      s.fov = 30;
      s.shift = 0;
    }
    camera.position.copy(position);
    camera.lookAt(target);
    const cam = camera as import("three").PerspectiveCamera;
    cam.fov = s.fov;
    cam.setViewOffset(
      size.width,
      size.height,
      -s.shift * size.width,
      -size.height *
        (layout === "mobile"
          ? 0.015
          : 0.13 - approach * 0.125 + arrival * 0.09),
      size.width,
      size.height,
    );
    cam.updateProjectionMatrix();
    if (debugCamera?.current) {
      debugCamera.current.position.copy(position);
      debugCamera.current.target.copy(target);
    }
  });
  return null;
}
