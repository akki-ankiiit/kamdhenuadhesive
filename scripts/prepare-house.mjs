// Web copy of the supplied Bondure material house: the 70 MB source stays untouched.
// Draw calls drop from ~1,600 meshes to one per material, trees and unrelated packs are removed, textures are resized
// and glass uses alpha instead of the extra transmission render pass.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  compactPrimitive,
  dedup,
  flatten,
  join,
  meshopt,
  prune,
  simplifyPrimitive,
  textureCompress,
  weld,
} from "@gltf-transform/functions";
import {
  MeshoptDecoder,
  MeshoptEncoder,
  MeshoptSimplifier,
} from "meshoptimizer";
import sharp from "sharp";
import fs from "node:fs";

await Promise.all([
  MeshoptDecoder.ready,
  MeshoptEncoder.ready,
  MeshoptSimplifier.ready,
]);
const source = "source-assets/models/mobile-van/Bondure_Material_House_Recovered.glb";
const target = "public/models/mobile-van/house.glb";
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
const doc = await io.read(source);
const root = doc.getRoot();

for (const node of root.listNodes()) {
  if (/^(Tree •|BAG_BONDURE|Landscape gravel bed)/i.test(node.getName()))
    node.dispose();
}
await doc.transform(prune());
for (const material of root.listMaterials()) {
  const transmission = material.getExtension("KHR_materials_transmission");
  if (transmission) {
    const base = material.getBaseColorFactor();
    material.setBaseColorFactor([
      base[0],
      base[1],
      base[2],
      Math.max(0.18, 1 - transmission.getTransmissionFactor() * 0.85),
    ]);
    material.setAlphaMode("BLEND");
    material.setExtension("KHR_materials_transmission", null);
  }
  material.setExtension("KHR_materials_clearcoat", null);
}

await doc.transform(
  dedup(),
  flatten(),
  join({ keepMeshes: false, keepNamed: false }),
  weld(),
  // The trees and potted plants carry almost all of the 1.6 M triangles.
  async () => {
    const rules = [
      [/potted_plant_01_leaves/, 0.06, 0.1, true],
      [/potted_plant_01_pot/, 0.12, 0.03],
      [/BH •/, 0.4, 0.01],
      [/./, 0.1, 0.02],
    ];
    for (const mesh of root.listMeshes())
      for (const primitive of mesh.listPrimitives()) {
        const triangles = (primitive.getIndices()?.getCount() ?? 0) / 3;
        const name = primitive.getMaterial()?.getName() ?? "";
        const rule = rules.find(([pattern]) => pattern.test(name));
        if (!rule || triangles < 1500) continue;
        if (rule[3]) {
          // leaf cards are disconnected, so regular simplification cannot merge them
          const indices = primitive.getIndices();
          const positions = primitive.getAttribute("POSITION").getArray();
          const target = Math.max(3000, Math.floor(triangles * rule[1])) * 3;
          const [reduced] = MeshoptSimplifier.simplifySloppy(
            indices.getArray(),
            positions,
            3,
            null,
            target,
            rule[2],
          );
          indices.setArray(reduced);
          compactPrimitive(primitive);
        } else
          simplifyPrimitive(primitive, {
            simplifier: MeshoptSimplifier,
            ratio: rule[1],
            error: rule[2],
            lockBorder: false,
          });
      }
  },
  prune(),
  textureCompress({
    encoder: sharp,
    targetFormat: "webp",
    resize: [1024, 1024],
    quality: 82,
  }),
  meshopt({ encoder: MeshoptEncoder, level: "high" }),
);
await io.write(target, doc);
let tris = 0;
for (const mesh of root.listMeshes())
  for (const primitive of mesh.listPrimitives())
    tris += (primitive.getIndices()?.getCount() ?? 0) / 3;
console.log(
  `house.glb ${(fs.statSync(target).size / 1e6).toFixed(2)} MB, ${tris} triangles, ${root.listMeshes().length} meshes, ${root.listMaterials().length} materials`,
);
