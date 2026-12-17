"use client";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useJourneyModel } from "./lib/journeyLoader";
import {
  Box3,
  DoubleSide,
  Matrix4,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Vector3,
  InstancedMesh,
  Group,
  BoxGeometry,
  type Material,
  Mesh,
} from "three";
import { COLORS, GROUND_Y } from "./lib/journeyConfig";
import { getJourneyData } from "./lib/journeyData";

type Vec3 = [number, number, number];

const make = (
  color: string,
  roughness = 0.9,
  extra: Partial<MeshStandardMaterial> = {},
) =>
  Object.assign(
    new MeshStandardMaterial({ color, roughness, metalness: 0 }),
    extra,
  );

/** Shared roadside materials, created once. */
export const MAT = {
  concrete: make(COLORS.concrete, 0.92),
  concreteDark: make("#a9a79f", 0.93),
  warmWhite: make("#ece9e0", 0.88),
  stone: make("#d9d3c5", 0.82),
  stoneDark: make("#8d887d", 0.85),
  marble: make("#e8e5de", 0.35),
  timber: make("#9a7a57", 0.75),
  timberDark: make("#5d4a37", 0.75),
  steel: make("#7d838a", 0.5, { metalness: 0.6 }),
  leafDark: make("#79816c", 0.95),
  pallet: make("#b5946a", 0.85),
  canvas: make("#f4f2ec", 0.95, { side: DoubleSide }),
  tile: make("#e2ded3", 0.5),
  tileAccent: make("#a49d8e", 0.55),
  glass: new MeshPhysicalMaterial({
    color: "#6d7c85",
    roughness: 0.27,
    metalness: 0,
    envMapIntensity: 1.1,
    clearcoat: 0.6,
  }),
} as const;

const unitBox = new BoxGeometry();
export function Box({
  size,
  position,
  material,
  rotation,
  cast = true,
  receive = true,
}: {
  size: Vec3;
  position: Vec3;
  material: Material;
  rotation?: Vec3;
  cast?: boolean;
  receive?: boolean;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      material={material}
      castShadow={cast}
      receiveShadow={receive}
      geometry={unitBox}
      scale={size}
    />
  );
}

/** A box that rests on the ground: y is the height above the ground plane. */
export function Block({
  size,
  at,
  material,
  rotation,
  lift = 0,
}: {
  size: Vec3;
  /** x (left of the road), z (along the road) */
  at: [number, number];
  material: Material;
  rotation?: Vec3;
  lift?: number;
}) {
  return (
    <Box
      size={size}
      position={[at[0], GROUND_Y + lift + size[1] / 2, at[1]]}
      material={material}
      rotation={rotation}
    />
  );
}

/** Local frame at a stop: +Z follows the road, +X is the road's left, y = 0 is the asphalt surface. */
export function StopAnchor({
  index,
  children,
}: {
  index: 0 | 1 | 2;
  children: ReactNode;
}) {
  const stop = getJourneyData().stops[index];
  const anchor = useRef<Group>(null);
  // Batch within each stop so the two distant sites can still be culled independently.
  useLayoutEffect(() => {
    const root = anchor.current!;
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert();
    const batches = new Map<string, Mesh[]>();
    root.traverse((node) => {
      if (
        !(node instanceof Mesh) ||
        node instanceof InstancedMesh ||
        Array.isArray(node.material)
      )
        return;
      const key = `${node.geometry.uuid}/${node.material.uuid}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key)!.push(node);
    });
    const instances: InstancedMesh[] = [];
    for (const parts of batches.values()) {
      if (parts.length < 2) continue;
      const first = parts[0];
      const batch = new InstancedMesh(
        first.geometry,
        first.material,
        parts.length,
      );
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      parts.forEach((part, i) => {
        batch.setMatrixAt(
          i,
          new Matrix4().multiplyMatrices(inverse, part.matrixWorld),
        );
        part.visible = false;
      });
      root.add(batch);
      instances.push(batch);
    }
    return () => {
      for (const batch of instances) {
        root.remove(batch);
        batch.dispose();
      }
      for (const parts of batches.values())
        for (const part of parts) part.visible = true;
    };
  }, [stop]);
  return (
    <group ref={anchor} position={stop.position} rotation={[0, stop.yaw, 0]}>
      {children}
    </group>
  );
}

const bagCache = new Set<string>();
function matte(scene: Object3D) {
  scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material]) {
      const p = m as MeshPhysicalMaterial;
      if (bagCache.has(p.uuid)) continue;
      bagCache.add(p.uuid);
      p.roughness = 0.9;
      p.roughnessMap = null;
      p.metalness = 0;
      if ("specularIntensity" in p) p.specularIntensity = 0.1;
      if ("clearcoat" in p) p.clearcoat = 0;
      p.envMapIntensity = 0.45;
      p.needsUpdate = true;
    }
  });
}

/** The real Kamdhenu pack models, scaled to a plausible bag height. Printed labels come from the GLB itself. */
export function ProductBag({
  model,
  position,
  yaw = 0,
  lying = true,
  height = 0.64,
}: {
  model: string;
  position: Vec3;
  yaw?: number;
  lying?: boolean;
  height?: number;
}) {
  const { scene } = useJourneyModel(model);
  const { object, scale, offset, thickness } = useMemo(() => {
    const object = scene.clone(true);
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    return {
      object,
      thickness: (height * size.z) / size.y / 2,
      scale: height / size.y,
      offset: new Vector3(-centre.x, -box.min.y, -centre.z),
    };
  }, [scene, height]);
  useLayoutEffect(() => {
    matte(object);
    object.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [object]);
  // lying flat: front face up, bottom of the bag toward +Z

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <group
        position={lying ? [0, thickness, height / 2] : [0, 0, 0]}
        rotation={lying ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
      >
        <group scale={scale}>
          <primitive object={object} position={offset} />
        </group>
      </group>
    </group>
  );
}

export const BAG_MODELS = {
  k60: "/models/mobile-van/k60.glb",
  k80: "/models/mobile-van/k80.glb",
  k90: "/models/mobile-van/k90.glb",
  grout: "/models/mobile-van/grout.glb",
} as const;

/** Timber pallet. */
export function Pallet({
  at,
  yaw = 0,
  y = GROUND_Y,
}: {
  at: [number, number];
  yaw?: number;
  y?: number;
}) {
  return (
    <group position={[at[0], y, at[1]]} rotation={[0, yaw, 0]}>
      {[-0.45, 0, 0.45].map((x) => (
        <Box
          key={x}
          size={[0.14, 0.1, 1.2]}
          position={[x, 0.05, 0]}
          material={MAT.pallet}
        />
      ))}
      {[-0.5, -0.17, 0.17, 0.5].map((z) => (
        <Box
          key={z}
          size={[1.1, 0.03, 0.12]}
          position={[0, 0.115, z]}
          material={MAT.pallet}
        />
      ))}
    </group>
  );
}

/** A pallet loaded with the real Kamdhenu packs, laid flat in tidy layers. */
export function BagPallet({
  at,
  yaw = 0,
  model,
  layers = 5,
  height = 0.6,
  thickness = 0.13,
}: {
  at: [number, number];
  yaw?: number;
  model: string;
  layers?: number;
  height?: number;
  thickness?: number;
}) {
  const bags: { key: string; position: Vec3; turn: number }[] = [];
  for (let layer = 0; layer < layers; layer++)
    for (const x of [-0.26, 0.26])
      for (const z of [-0.3, 0.3])
        bags.push({
          key: `${layer}${x}${z}`,
          position: [x, 0.15 + layer * thickness, z],
          turn: (layer % 2 ? 0.04 : -0.03) + x * 0.02,
        });
  return (
    <group position={[at[0], GROUND_Y, at[1]]} rotation={[0, yaw, 0]}>
      <Pallet at={[0, 0]} y={0} />
      {bags.map((b) => (
        <ProductBag
          key={b.key}
          model={model}
          position={b.position}
          yaw={b.turn}
          lying
          height={height}
        />
      ))}
    </group>
  );
}

/** Packs standing in a row, as they are lined up for a demonstration or hand-over. */
export function BagRow({
  at,
  yaw = 0,
  models,
  count = 6,
  spacing = 0.44,
  height = 0.64,
}: {
  at: [number, number];
  yaw?: number;
  models: string[];
  count?: number;
  spacing?: number;
  height?: number;
}) {
  return (
    <group position={[at[0], GROUND_Y, at[1]]} rotation={[0, yaw, 0]}>
      {Array.from({ length: count }, (_, i) => (
        <ProductBag
          key={i}
          model={models[i % models.length]}
          position={[0, 0, (i - (count - 1) / 2) * spacing]}
          yaw={Math.PI / 2 + (i % 2 ? 0.07 : -0.05)}
          lying={false}
          height={height}
        />
      ))}
    </group>
  );
}

/** Low hedge / planter greenery, instanced as rounded boxes. */
export function Shrubs({
  spots,
}: {
  spots: { x: number; z: number; w: number; h: number }[];
}) {
  const ref = useRef<InstancedMesh>(null);
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new Matrix4();
    const q = new Quaternion();
    spots.forEach((s, i) => {
      m.compose(
        new Vector3(s.x, GROUND_Y + s.h * 0.45, s.z),
        q,
        new Vector3(s.w, s.h, s.w),
      );
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, spots.length]}
      material={MAT.leafDark}
      castShadow
      receiveShadow
    >
      <icosahedronGeometry args={[0.5, 1]} />
    </instancedMesh>
  );
}
