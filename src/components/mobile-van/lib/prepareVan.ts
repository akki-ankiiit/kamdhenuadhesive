import {
  CanvasTexture,
  MeshBasicMaterial,
  PlaneGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
} from "three";
import { VAN } from "./journeyConfig";

// A small ambient shadow complements the moving directional shadow at the tyre contacts.
function contactShadows() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#000e");
  gradient.addColorStop(0.46, "#0009");
  gradient.addColorStop(1, "#0000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const map = new CanvasTexture(canvas);
  const material = new MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const plane = new PlaneGeometry();
  function add(
    parent: Object3D,
    x: number,
    z: number,
    length: number,
    width: number,
  ) {
    const patch = new Mesh(plane, material);
    patch.position.set(x, 0.004, z);
    patch.rotation.x = -Math.PI / 2;
    patch.scale.set(length, width, 1);
    parent.add(patch);
  }
  return {
    add,
    dispose() {
      map.dispose();
      material.dispose();
      plane.dispose();
    },
  };
}

export type WheelRig = {
  /** only the front wheels have a steering group */
  steer: Group | null;
  roll: Object3D;
  side: "left" | "right";
};

export type VanRig = ReturnType<typeof prepareVan>;

/** The web model has pre-batched indexed geometry and explicit wheel pivots.
 * Clone transforms only; geometry, materials and textures stay in the loader cache. */
export function prepareVan(scene: Object3D) {
  const group = new Group();
  const model = scene.clone(true);
  const brakeMaterials = new Set<MeshStandardMaterial>();
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    part.castShadow = part.receiveShadow = true;
    if (VAN.brakeLampMaterial.test(part.material.name))
      brakeMaterials.add(part.material);
  });
  const shadow = contactShadows();
  shadow.add(model, 0, 0, 6.2, 2.8);
  const rolling: WheelRig[] = ["fl", "fr", "rl", "rr"].map((id) => {
    const roll = model.getObjectByName("wheel_" + id);
    if (!roll?.parent) throw new Error(`Missing wheel_${id} in van.glb`);
    shadow.add(model, roll.position.x, roll.position.z, 1.1, 0.65);
    const steer = id.startsWith("f") ? new Group() : null;
    if (steer) {
      roll.parent.add(steer);
      steer.position.copy(roll.position);
      roll.position.set(0, 0, 0);
      steer.add(roll);
    }
    return { steer, roll, side: id.endsWith("l") ? "left" : "right" };
  });
  model.rotation.y = VAN.correction;
  model.scale.setScalar(VAN.scale);
  model.position.z = -VAN.rearAxleX * VAN.scale;
  group.add(model);
  return { group, rolling, brakeMaterials, dispose: shadow.dispose };
}
