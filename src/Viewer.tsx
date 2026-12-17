"use client";
import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { compactModels, mobileProduct } from './lib/modelVariant';
import { Box3, Vector3 } from "three";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
type Options = {
  path: string;
  onReady: (ready: boolean) => void;
  camera?: [number, number, number];
  scale?: number;
  rotation?: number;
  lighting?: number;
};
function Model({ path, onReady, rotation, scale = 1 }: Options) {
  const [compact] = useState(compactModels);
  const { scene } = useGLTF(compact ? mobileProduct(path) : path, false, !compact);
  const [center, size] = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    return [
      bounds.getCenter(new Vector3()).negate(),
      bounds.getSize(new Vector3()),
    ];
  }, [scene]);
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady(true));
    return () => {
      cancelAnimationFrame(id);
      onReady(false);
    };
  }, [onReady]);
  return (
    <group scale={scale / Math.max(size.y, size.x)} rotation-y={rotation}>
      <primitive object={scene} position={center} />
    </group>
  );
}
export default function Viewer({
  camera = [0, 0.18, 3],
  lighting = 2.1,
  rotation = -0.32,
  ...props
}: Options) {
  const [angle, set] = useState(0);
  const drag = useRef<number | null>(null);
  return (
    <div
      className="viewer"
      onPointerDown={(e) => {
        drag.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current !== null) {
          const movement = (e.clientX - drag.current) * 0.012;
          set((previous) => previous + movement);
          drag.current = e.clientX;
        } else if (e.pointerType === "mouse")
          set(
            (e.nativeEvent.offsetX / e.currentTarget.clientWidth) * 0.5 - 0.25,
          );
      }}
      onLostPointerCapture={() => (drag.current = null)}
    >
      <Canvas
        flat
        frameloop="demand"
        dpr={[1, 1.6]}
        camera={{ position: camera, fov: 20 }}
        fallback={null}
      >
        <hemisphereLight intensity={1.7} groundColor="#dbd1be" />
        <directionalLight position={[3, 4, 4]} intensity={lighting} />
        <Suspense fallback={null}>
          <Model {...props} rotation={rotation + angle} />
        </Suspense>
      </Canvas>
    </div>
  );
}
