// Web copy of the Tile Grout sachet: supplied mockup guide removed, textures downsampled, geometry Meshopt-compressed.
// The original "Tile Grout Packet.glb" stays untouched.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptEncoder } from "meshoptimizer";
import { meshopt, prune, dedup } from "@gltf-transform/functions";
import sharp from "sharp";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read("source-assets/models/web/Tile Grout Packet.glb");
for (const node of doc.getRoot().listNodes())
  if (/^front shape guide/i.test(node.getName())) node.dispose();
await doc.transform(prune(), dedup());
for (const t of doc.getRoot().listTextures()) {
  t.setImage(
    await sharp(t.getImage())
      .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer(),
  ).setMimeType("image/jpeg");
}
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "medium" }));
await io.write("public/models/web/grout.glb", doc);
console.log("grout written");
