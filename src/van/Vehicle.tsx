"use client";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo, Suspense } from "react";
import {
  AnimationMixer,
  Box3,
  LoopOnce,
  MathUtils,
  Quaternion,
  Vector3,
  type Object3D,
} from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

type Props = {
  path: string;
  progress: number;
  onLoad: (value: boolean) => void;
  onRig: (value: boolean) => void;
};
const smooth = (x: number) => MathUtils.smoothstep(x, 0, 1);

// Rig contract: Y up, nose toward -X, wheel pivots centred on the Z axles.
function prepare(scene: Object3D) {
  const vehicle = clone(scene);
  vehicle.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(vehicle);
  const centre = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const wheels: {
    node: Object3D;
    rest: Quaternion;
    axis: Vector3;
    radius: number;
  }[] = [];
  vehicle.traverse((node) => {
    if (!/^wheel_(fl|fr|rl|rr)$/i.test(node.name) || !node.parent) return;
    const box = new Box3().setFromObject(node);
    const radius = box.getSize(new Vector3()).y / 2;
    if (
      radius <= 0 ||
      box
        .getCenter(new Vector3())
        .distanceTo(node.getWorldPosition(new Vector3())) >
        radius * 0.12
    )
      return;
    const axis = new Vector3(0, 0, 1).applyQuaternion(
      node.parent.getWorldQuaternion(new Quaternion()).invert(),
    );
    wheels.push({ node, rest: node.quaternion.clone(), radius, axis });
  });
  return {
    vehicle,
    wheels,
    size,
    offset: new Vector3(-centre.x, -bounds.min.y, -centre.z),
  };
}
function Van({ path, progress, onLoad, onRig }: Props) {
  const { scene, animations } = useGLTF(path);
  const { vehicle, wheels, offset, size } = useMemo(
    () => prepare(scene),
    [scene],
  );
  const { camera, invalidate, size: viewport } = useThree();
  const clip = animations.find((a) =>
    /^(open[_ -]?(compartment|display)|compartment[_ -]?open)$/i.test(a.name),
  );
  const mixer = useMemo(() => new AnimationMixer(vehicle), [vehicle]);
  useLayoutEffect(() => {
    if (clip) {
      const action = mixer.clipAction(clip);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
    }
    onRig(!!clip);
    const frame = requestAnimationFrame(() => onLoad(true));
    return () => {
      cancelAnimationFrame(frame);
      onLoad(false);
      mixer.stopAllAction();
      mixer.uncacheRoot(vehicle);
    };
  }, [clip, mixer, onLoad, onRig, vehicle]);
  const entry = 1 - Math.pow(1 - Math.min(1, progress * 3), 3);
  const opening = smooth(progress * 3 - 1);
  const delivery = smooth(progress * 3 - 2);
  const distance = size.x * 0.32;
  const x = distance * (1 - entry);
  const scale = 4.6 / size.x;
  useLayoutEffect(() => {
    if (clip) {
      const action = mixer.clipAction(clip);
      action.paused = false;
      mixer.setTime(clip.duration * opening);
    }
    for (const { node, rest, radius, axis } of wheels) {
      const revolutions = (distance * entry) / (2 * Math.PI * radius);
      node.quaternion
        .setFromAxisAngle(axis, 2 * Math.PI * revolutions)
        .multiply(rest);
    }
    const aspect = viewport.width / viewport.height;
    const height = size.y * scale;
    const depth =
      Math.max(height * 1.25, 6.9 / aspect) / (2 * Math.tan(Math.PI / 12)) +
      0.85;
    camera.position.set(
      -2.6 + delivery * 0.8,
      height * 0.75,
      depth - 0.22 * opening - 0.25 * delivery,
    );
    camera.lookAt(0.2 * delivery, height * 0.5 + 0.07 * delivery, 0);
    invalidate();
  }, [
    camera,
    clip,
    delivery,
    distance,
    entry,
    invalidate,
    mixer,
    opening,
    scale,
    size,
    viewport,
    wheels,
  ]);
  return (
    <group position-x={x * scale}>
      <group scale={scale}>
        <group position={offset}>
          <primitive object={vehicle} />
        </group>
      </group>
      <ContactShadows
        position={[0, -0.01, 0]}
        scale={7}
        resolution={512}
        opacity={0.68}
        blur={1.8}
        far={1.5}
      />
    </group>
  );
}
export default function Vehicle(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ fov: 30, position: [-2.6, 2, 7] }}
      flat
    >
      <hemisphereLight intensity={1.65} groundColor="#ccb69d" />
      <directionalLight position={[-3, 5, 2]} intensity={2.2} />
      <Suspense fallback={null}>
        <Van {...props} />
      </Suspense>
    </Canvas>
  );
}
