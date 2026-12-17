"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useRef } from "react";
import type { Group } from "three";
type Vector = [number, number, number];
const GAP = 0.25;
function Slab({
  name,
  size,
  at,
  color,
  texture = false,
}: {
  name: string;
  size: Vector;
  at: Vector;
  color: string;
  texture?: boolean;
}) {
  const map = useTexture("/images/limestone.webp");
  return (
    <mesh position={at} name={name}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        map={texture ? map : null}
        roughness={texture ? 0.88 : 0.42}
      />
    </mesh>
  );
}
// Base height and how many gaps each layer rises when the stack opens.
const LEVELS = [
  [0, 0],
  [0.077, 1],
  [0.097, 2],
  [0.106, 3],
] as const;
function Assembly({ open }: { open: boolean }) {
  const root = useRef<Group>(null);
  const gap = useRef(open ? GAP : 0);
  useFrame(({ invalidate }, dt) => {
    const goal = open ? GAP : 0;
    gap.current += (goal - gap.current) * (1 - Math.exp(-dt * 6));
    if (Math.abs(goal - gap.current) < 0.0004) gap.current = goal;
    root.current?.position.set(0, -0.025 - gap.current * 1.5, 0);
    LEVELS.forEach(([y, k], i) =>
      root.current?.children[i]?.position.set(0, y + gap.current * k, 0),
    );
    if (gap.current !== goal) invalidate();
  });
  return (
    <group ref={root}>
      <group>
        <Slab
          name="Concrete base"
          at={[0, 0, 0]}
          size={[1.21, 0.12, 1.21]}
          color="#8f8b84"
          texture
        />
      </group>
      <group>
        <Slab
          name="Prepared substrate"
          at={[0, 0, 0]}
          size={[1.21, 0.034, 1.21]}
          color="#c4a97d"
        />
      </group>
      <group>
        <Slab
          name="Adhesive bed"
          at={[0, 0, 0]}
          size={[1.21, 0.006, 1.21]}
          color="#e8a33d"
        />
      </group>
      <group name="Tile slabs">
        {[-0.3025, 0.3025].flatMap((x) =>
          [-0.3025, 0.3025].map((z) => (
            <Slab
              key={`${x}${z}`}
              at={[x, 0, z]}
              size={[0.6, 0.012, 0.6]}
              color="#fbfaf6"
              name="Porcelain slab"
            />
          )),
        )}
        <group name="Grout joints">
          <Slab
            name="Centre joint"
            at={[0, 0, 0]}
            size={[0.005, 0.011, 1.205]}
            color="#102344"
          />
          {[-0.3025, 0.3025].map((x) => (
            <Slab
              name="Cross joint"
              key={x}
              at={[x, 0, 0]}
              size={[0.6, 0.011, 0.005]}
              color="#102344"
            />
          ))}
        </group>
      </group>
    </group>
  );
}
export default function Layers({ open }: { open: boolean }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [2, 1.55, 2.6], fov: 30 }}
      flat
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[2, 5, -1]} intensity={2} />
      <directionalLight position={[-3, 2, 3]} intensity={0.6} />
      <Suspense fallback={null}>
        <Assembly open={open} />
      </Suspense>
    </Canvas>
  );
}
