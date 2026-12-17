"use client";
import { useLayoutEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useJourneyModel } from "./lib/journeyLoader";
import type { Mesh, Material } from "three";
import { HOUSE } from "./lib/journeyConfig";

/** Progress at which the house starts loading: late enough not to compete with the first stops. */
const LOAD_AT = 0.38;

function HouseModel({ onReady }: { onReady: () => void }) {
  const { scene } = useJourneyModel(HOUSE.model);
  useLayoutEffect(() => {
    scene.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = !(mesh.material as Material).transparent;
      mesh.receiveShadow = true;
      for (const material of Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material]) {
        const m = material as Material;
        if (m.transparent) m.depthWrite = false;
      }
    });
    onReady();
  }, [scene, onReady]);
  return (
    <group name="Home arrival">
      <mesh
        position={[
          HOUSE.x + HOUSE.bayX,
          -0.08,
          HOUSE.plazaFrontZ - (HOUSE.modelFrontZ - HOUSE.drivewayZ) / 2,
        ]}
        receiveShadow
      >
        <boxGeometry args={[4.65, 0.16, HOUSE.modelFrontZ - HOUSE.drivewayZ]} />
        <meshStandardMaterial color="#aaa9a3" roughness={0.9} />
      </mesh>
      <primitive
        object={scene}
        position={[
          HOUSE.x,
          -HOUSE.drivewayY,
          HOUSE.plazaFrontZ - HOUSE.modelFrontZ,
        ]}
      />
    </group>
  );
}

/** The Bondure material house at the end of the drive, mounted once the journey nears it. */
export default function House({
  state,
  touring,
  onReady,
}: {
  onReady: () => void;
  touring: boolean;
  state: React.RefObject<{ progress: number }>;
}) {
  const [active, setActive] = useState(false);
  useFrame(() => {
    if (!active && state.current.progress > LOAD_AT) setActive(true);
  });
  return active || touring ? <HouseModel onReady={onReady} /> : null;
}
