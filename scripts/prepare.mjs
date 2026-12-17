import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import sharp from "sharp";
import { MeshoptEncoder } from "meshoptimizer";
import { meshopt } from "@gltf-transform/functions";
await MeshoptEncoder.ready;
import fs from "node:fs";
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
fs.mkdirSync("public/models/web", { recursive: true });
for (const [slug, n] of Object.entries({
  k90: "K90_White",
  "kamdhenu-x": "Kamdhenu_X_White",
  infinia: "Infinia",
  k50: "K50",
  k60: "K60_White",
  k80: "K80_White",
})) {
  const doc = await io.read("source-assets/models/products/" + n + ".glb");
  for (const t of doc.getRoot().listTextures()) {
    if (slug === "k90" && t.getName() === "Front")
      await sharp(t.getImage())
        .resize(2600)
        .extract({ left: 1500, top: 480, width: 800, height: 235 })
        .png()
        .toFile("public/images/logo.png");
    const size = /normal|roughness/i.test(t.getName()) ? 512 : 1800;
    t.setImage(
      await sharp(t.getImage())
        .resize(size, size, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 87 })
        .toBuffer(),
    ).setMimeType("image/jpeg");
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  await io.write(`public/models/web/${slug}.glb`, doc);
}
