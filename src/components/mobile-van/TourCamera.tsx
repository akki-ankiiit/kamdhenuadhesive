"use client";
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Fog, PerspectiveCamera, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { HOUSE } from "./lib/journeyConfig";
import { views, type Tour } from "./tourViews";

export default function TourCamera({ view, commandRef }: Tour) {
  const { get, size } = useThree();
  useLayoutEffect(() => {
    const { camera, gl, invalidate, scene } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    const origin = new Vector3(
      HOUSE.x,
      -HOUSE.drivewayY,
      HOUSE.plazaFrontZ - HOUSE.modelFrontZ,
    );
    const preset = views[view];
    const inside = "eye" in preset;
    const aspect = size.width / size.height;
    const controls = new OrbitControls(camera, gl.domElement);
    const previousNear = camera.near;
    camera.clearViewOffset();
    camera.near = inside ? 0.025 : 0.2;
    if (scene.fog instanceof Fog) {
      scene.fog.near = 120;
      scene.fog.far = 240;
    }
    controls.enablePan = !inside;
    controls.rotateSpeed = inside ? -0.45 : 0.65;
    controls.minPolarAngle = inside ? 0.16 : 0.055;
    controls.maxPolarAngle = inside ? Math.PI - 0.16 : Math.PI / 2 - 0.045;
    controls.minDistance = inside ? 0.035 : 4;
    controls.maxDistance = inside ? 0.15 : Math.max(68, 48 / aspect);
    const update = () => {
      if (inside)
        camera.fov = Math.min(
          100,
          controls.getDistance() * (aspect < 1 ? 900 : 730),
        );
      camera.updateProjectionMatrix();
      invalidate();
    };
    const reset = () => {
      if (inside) {
        controls.target.copy(origin).add(new Vector3(...preset.eye));
        camera.position
          .copy(controls.target)
          .add(
            new Vector3(...preset.eye)
              .sub(new Vector3(...preset.look))
              .setLength(0.1),
          );
      } else {
        camera.fov = 38;
        controls.target.copy(origin).add(new Vector3(0, 2.75, 1.8));
        controls.cursor.copy(controls.target);
        controls.maxTargetRadius = 12;
        camera.position
          .copy(controls.target)
          .add(
            new Vector3(-0.33, 0.36, 1).setLength(Math.max(34, 44 / aspect)),
          );
      }
      controls.update();
      update();
    };
    reset();
    controls.addEventListener("change", update);
    commandRef.current = (action) => {
      switch (action) {
        case "in":
          controls.dollyIn(0.8);
          break;
        case "out":
          controls.dollyOut(0.8);
          break;
        case "left":
          controls.rotateLeft(0.24);
          break;
        case "right":
          controls.rotateLeft(-0.24);
          break;
        case "up":
          controls.rotateUp(inside ? -0.14 : 0.14);
          break;
        case "down":
          controls.rotateUp(inside ? 0.14 : -0.14);
          break;
        case "reset":
          reset();
          break;
      }
    };
    return () => {
      controls.removeEventListener("change", update);
      controls.dispose();
      commandRef.current = null;
      camera.near = previousNear;
      invalidate();
    };
  }, [get, size.width, size.height, view, commandRef]);
  return null;
}
