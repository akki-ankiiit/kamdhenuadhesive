/* eslint-disable react-hooks/immutability -- imperative three.js scene objects are mutated by design */
"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ACESFilmicToneMapping,
  Box3,
  Box3Helper,
  Group,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  PCFShadowMap,
  Vector3,
} from "three";
import AsphaltRoad from "./AsphaltRoad";
import TourCamera from "./TourCamera";
import type { Tour } from "./tourViews";
import CameraRig from "./CameraRig";
import Environment from "./Environment";
import OptionalAsset from "./OptionalAsset";
import House from "./House";
import JourneyLighting from "./JourneyLighting";
import MobileVanModel from "./MobileVanModel";
import { COLORS, RENDER, VAN, WHEELBASE } from "./lib/journeyConfig";
import { getJourneyData } from "./lib/journeyData";
import { createPose, type VanPose } from "./lib/vehiclePhysics";
import type { VanRig } from "./lib/prepareVan";

export type JourneyState = {
  progress: number;
  invalidate: (() => void) | null;
  debug?: { pose: VanPose; camera: { position: Vector3; target: Vector3 } };
};

const offset = new Vector3(...RENDER.key);
const UP = new Vector3(0, 1, 0);

function Controller({
  onHouseFailure,
  state,
  layout,
  debug,
  onReady,
  onHouseReady,
  tour,
}: {
  state: React.RefObject<JourneyState>;
  layout: "desktop" | "mobile";
  debug: boolean;
  onReady: () => void;
  onHouseReady: () => void;
  onHouseFailure: () => void;
  tour: Tour | null;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const rigRef = useRef<VanRig | null>(null);
  const [environmentReady, setEnvironmentReady] = useState(false);
  const [rigReady, setRigReady] = useState(false);
  const onEnvironment = useCallback(() => setEnvironmentReady(true), []);
  useEffect(() => {
    if (environmentReady && rigReady) onReady();
  }, [environmentReady, rigReady, onReady]);
  const keyRef = useRef<DirectionalLight>(null);
  const poseRef = useRef<VanPose>(createPose());
  const cameraDebug = useRef({
    position: new Vector3(),
    target: new Vector3(),
  });

  useEffect(() => {
    const journey = state.current;
    journey.invalidate = invalidate;
    return () => {
      journey.invalidate = null;
    };
  }, [invalidate, state]);

  const onRig = useCallback(
    (rig: VanRig) => {
      rigRef.current = rig;
      setRigReady(true);
      invalidate();
    },
    [invalidate],
  );

  useFrame(() => {
    const rig = rigRef.current;
    const { vehicle } = getJourneyData();
    const p = tour ? 1 : state.current.progress;
    const pose = vehicle.pose(p, poseRef.current);
    if (rig) {
      const g = rig.group;
      g.position.copy(pose.position);
      g.rotation.y = pose.yaw;
      const angle = -pose.distance / (VAN.wheelRadius * VAN.scale);
      for (const w of rig.rolling) {
        w.roll.rotation.z = angle;
        if (w.steer)
          w.steer.rotation.y =
            w.side === "left" ? pose.steerLeft : pose.steerRight;
      }

      for (const m of rig.brakeMaterials) {
        m.emissiveIntensity = 1 + pose.brake * VAN.brakeEmissive;
      }
    }
    const key = keyRef.current;
    if (key) {
      key.position
        .copy(offset)
        .applyAxisAngle(UP, pose.yaw - Math.PI / 2)
        .add(pose.position);
      key.target.position.copy(pose.position);
      key.target.updateMatrixWorld();
    }
    if (debug) {
      state.current.debug = { pose, camera: cameraDebug.current };
    }
  }, -1);

  return (
    <>
      <JourneyLighting mobile={layout === "mobile"} keyRef={keyRef} />
      <Suspense fallback={null}>
        <MobileVanModel onRig={onRig} />
      </Suspense>
      <AsphaltRoad />
      <Environment onReady={onEnvironment} />
      <OptionalAsset onFailure={onHouseFailure}>
        <House onReady={onHouseReady} />
      </OptionalAsset>
      {tour ? (
        <TourCamera {...tour} />
      ) : (
        <CameraRig
          progress={state as React.RefObject<{ progress: number }>}
          poseRef={poseRef}
          layout={layout}
          debugCamera={cameraDebug}
        />
      )}
      {debug && !tour && (
        <DebugHelpers poseRef={poseRef} cameraRef={cameraDebug} />
      )}
      <fog attach="fog" args={[COLORS.background, 15, 58]} />
    </>
  );
}

function DebugHelpers({
  poseRef,
  cameraRef,
}: {
  poseRef: React.RefObject<VanPose>;
  cameraRef: React.RefObject<{ target: Vector3 }>;
}) {
  const { roadCurve, drive, stops } = getJourneyData();
  const [lines] = useState(() => {
    const make = (curve: typeof roadCurve, color: string) => {
      const pts = curve.getSpacedPoints(400);
      const positions: number[] = [];
      for (let i = 0; i < pts.length - 1; i++)
        positions.push(
          pts[i].x,
          0.3,
          pts[i].z,
          pts[i + 1].x,
          0.3,
          pts[i + 1].z,
        );
      const g = new BufferGeometry();
      g.setAttribute("position", new Float32BufferAttribute(positions, 3));
      return new LineSegments(
        g,
        new LineBasicMaterial({ color, depthTest: false }),
      );
    };
    return [make(roadCurve, "#ff00ff"), make(drive, "#00b3ff")];
  });
  const marker = useRef<Group>(null);
  const target = useRef<Group>(null);
  const [bounds] = useState(
    () =>
      new Box3Helper(
        new Box3(new Vector3(-1.13, 0, -1.13), new Vector3(1.13, 2.58, 3.65)),
        0x11ff66,
      ),
  );
  useEffect(
    () => () => {
      for (const line of [...lines, bounds]) {
        line.geometry.dispose();
        if (!Array.isArray(line.material)) line.material.dispose();
      }
    },
    [lines, bounds],
  );
  useFrame(() => {
    if (marker.current) {
      marker.current.position.copy(poseRef.current.position);
      marker.current.rotation.y = poseRef.current.yaw;
    }
    target.current?.position.copy(cameraRef.current.target);
  });
  return (
    <group>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      {stops.map((s, i) => (
        <mesh key={i} position={[s.position.x, 0.6, s.position.z]}>
          <sphereGeometry args={[0.5, 12, 12]} />
          <meshBasicMaterial color="#ff8800" depthTest={false} />
        </mesh>
      ))}
      <group ref={marker} renderOrder={10}>
        <primitive object={bounds} />
        {[0, WHEELBASE].map((z) => (
          <group key={z} position={[0, VAN.wheelCentreY, z]}>
            <mesh>
              <boxGeometry args={[1.8, 0.025, 0.025]} />
              <meshBasicMaterial color="#00ff66" depthTest={false} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[
                  side * (z ? VAN.wheelCentreZ.front : VAN.wheelCentreZ.rear),
                  0,
                  0,
                ]}
              >
                <sphereGeometry args={[0.085]} />
                <meshBasicMaterial color="#ff00ff" depthTest={false} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <group ref={target} renderOrder={11}>
        <mesh>
          <sphereGeometry args={[0.08]} />
          <meshBasicMaterial color="yellow" depthTest={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function MobileVanScene({
  onHouseFailure,
  state,
  layout,
  debug,
  onReady,
  onHouseReady,
  tour,
}: {
  state: React.RefObject<JourneyState>;
  layout: "desktop" | "mobile";
  debug: boolean;
  onReady: () => void;
  onHouseReady: () => void;
  onHouseFailure: () => void;
  tour: Tour | null;
}) {
  const mobile = layout === "mobile";
  return (
    <Canvas
      shadows={{ type: PCFShadowMap }}
      frameloop="demand"
      dpr={mobile ? RENDER.dprMobile : RENDER.dprDesktop}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 2, far: 500, position: [0, 20, 40] }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = RENDER.exposure;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <Controller
        onHouseFailure={onHouseFailure}
        state={state}
        layout={layout}
        debug={debug}
        onReady={onReady}
        onHouseReady={onHouseReady}
        tour={tour}
      />
    </Canvas>
  );
}
