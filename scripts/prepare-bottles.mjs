// Web copies of the two cleaner bottle models: overlay/section-view helper nodes removed,
// textures downsampled, geometry Meshopt-compressed. The originals stay untouched.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptEncoder } from "meshoptimizer";
import { meshopt, prune, dedup } from "@gltf-transform/functions";
import sharp from "sharp";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
for (const [slug, file] of Object.entries({
  crystalx: "CrystalX Bottle",
  shinex: "ShineX Bottle",
})) {
  const doc = await io.read(`source-assets/models/web/${file}.glb`);
  for (const node of doc.getRoot().listNodes())
    if (/^(overlay|shell cut)/i.test(node.getName())) node.dispose();
  // The source ships a single mold half (z <= 0). Mirror it across the mold plane so the bottle is closed.
  const shell = doc
    .getRoot()
    .listNodes()
    .find((n) => /^01\s+bottle shell/i.test(n.getName()));
  const mirror = doc
    .createNode(shell.getName() + " (mirrored half)")
    .setMesh(shell.getMesh())
    .setScale([1, 1, -1]);
  shell.getParentNode()
    ? shell.getParentNode().addChild(mirror)
    : doc.getRoot().getDefaultScene().addChild(mirror);
  // The closure material is named "vivid red" but ships with a white base colour; match the red safety ring.
  for (const m of doc.getRoot().listMaterials())
    if (/^closure/i.test(m.getName()))
      m.setBaseColorFactor([0.58, 0.011, 0.009, 1]);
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
  await io.write(`public/models/web/${slug}.glb`, doc);
  console.log(slug, "written");
}
