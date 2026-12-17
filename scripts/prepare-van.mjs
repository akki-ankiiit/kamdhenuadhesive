// Bake the static parts once, keeping the four rotating assemblies independent.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { getBounds, join, prune } from "@gltf-transform/functions";
import sharp from "sharp";
import { VAN } from "../src/components/mobile-van/lib/journeyConfig.ts";

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const folder = "public/models/mobile-van";
const doc = await io.read(`${folder}/Kamdhenu Mobile Van.glb`);
const root = doc.getRoot();
const [scene, alternate] = root.listScenes();
alternate.dispose();
for (const node of scene.listChildren())
  if (VAN.hiddenParts.test(node.getName())) node.dispose();
const [body] = scene.listChildren();
const wheels = {};
for (const part of body.listChildren()) {
  if (VAN.hiddenParts.test(part.getName())) {
    part.dispose();
    continue;
  }
  if (!VAN.wheelParts.test(part.getName())) continue;
  const { min, max } = getBounds(part);
  const [x, y, z] = min.map((v, i) => (v + max[i]) / 2);
  const front = x > 0;
  const axle = front ? VAN.frontAxleX : VAN.rearAxleX;
  if (Math.abs(z) < 0.5 || Math.hypot(x - axle, y - VAN.wheelCentreY) > 0.45)
    continue;
  const id = (front ? "f" : "r") + (z < 0 ? "l" : "r");
  const pivot = [
    axle,
    VAN.wheelCentreY,
    Math.sign(z) * VAN.wheelCentreZ[front ? "front" : "rear"],
  ];
  if (!wheels[id]) {
    wheels[id] = doc.createNode(`wheel_${id}`).setTranslation(pivot);
    body.addChild(wheels[id]);
  }
  part.setTranslation(part.getTranslation().map((v, i) => v - pivot[i]));
  wheels[id].addChild(part);
}
if (Object.keys(wheels).length !== 4) throw Error("Unexpected wheel hierarchy");
await doc.transform(prune(), join({ keepNamed: false }), prune());
doc.createExtension(EXTTextureWebP).setRequired(true);
for (const texture of root.listTextures()) {
  const image = await sharp(texture.getImage())
    .webp({ lossless: true, effort: 5 })
    .toBuffer();
  texture.setImage(image).setMimeType("image/webp");
}
for (const wheel of Object.values(wheels))
  if (!wheel.listChildren().length) throw Error("Missing wheel parts");
await io.write(`${folder}/van.glb`, doc);
console.log(
  root.listMeshes().length,
  "meshes",
  Object.values(wheels).map((w) => w.listChildren().length),
);
