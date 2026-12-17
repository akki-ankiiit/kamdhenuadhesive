"use client";
import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { DoubleSide, MeshStandardMaterial } from "three";
import { COLORS } from "./lib/journeyConfig";
import { createRoadGeometries } from "./lib/createRoadGeometry";
import { createAsphaltMaterial } from "./lib/createAsphaltMaterial";
import { getJourneyData } from "./lib/journeyData";

export default function AsphaltRoad() {
  const gl = useThree((s) => s.gl);
  const { geometries, asphalt, kerb, paint, dispose } = useMemo(() => {
    const { sampler } = getJourneyData();
    const geometries = createRoadGeometries(sampler);
    const asphalt = createAsphaltMaterial(
      Math.min(8, gl.capabilities.getMaxAnisotropy()),
    );
    const kerb = new MeshStandardMaterial({
      color: COLORS.concrete,
      roughness: 0.9,
      metalness: 0,
    });
    const paint = new MeshStandardMaterial({
      color: COLORS.marking,
      roughness: 0.82,
      metalness: 0,
      roughnessMap: asphalt.material.roughnessMap,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      side: DoubleSide,
    });
    const dispose = () => {
      Object.values(geometries).forEach(
        (g) => typeof g === "object" && g.dispose(),
      );
      asphalt.dispose();
      kerb.dispose();
      paint.dispose();
    };
    return { geometries, asphalt: asphalt.material, kerb, paint, dispose };
  }, [gl]);
  useEffect(() => dispose, [dispose]);
  return (
    <group name="Road">
      <mesh geometry={geometries.asphalt} material={asphalt} receiveShadow />
      <mesh
        geometry={geometries.kerbs}
        material={kerb}
        receiveShadow
        castShadow
      />
      <mesh geometry={geometries.edgeMarks} material={paint} receiveShadow />
      <mesh geometry={geometries.centreMarks} material={paint} receiveShadow />
    </group>
  );
}
