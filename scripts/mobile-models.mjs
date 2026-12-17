// Phone-specific render copies. The desktop models remain the source of truth.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dequantize, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { mkdirSync, readdirSync, statSync } from "node:fs";

await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const dir = "public/models";
mkdirSync(`${dir}/mobile`, { recursive: true });
const products = readdirSync(`${dir}/web`).filter((name) =>
  name.endsWith(".glb"),
);
const models = [...products, "van.glb", "house.glb"];
for (const name of models) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const van = name === "van.glb";
  const house = name === "house.glb";
  const doc = await io.read(`${dir}/${van || house ? "mobile-van" : "web"}/${name}`);
  const root = doc.getRoot();
  for (const m of root.listMaterials()) {
    m.setNormalTexture(null);
    // Materials using the map to mask metallic surfaces turn black without it.
    if (!house || m.getMetallicFactor() === 0) m.setMetallicRoughnessTexture(null);
    for (const ext of [
      "KHR_materials_clearcoat",
      "KHR_materials_specular",
      "KHR_materials_ior",
    ])
      m.setExtension(ext, null);
  }
  for (const ext of root.listExtensionsUsed()) {
    if (
      ["EXT_meshopt_compression", "EXT_texture_webp"].includes(
        ext.extensionName,
      )
    )
      ext.dispose();
  }
  // Plain buffers and JPEG/PNG artwork work even if the phone blocks WASM.
  await doc.transform(
    dequantize(),
    weld(),
    simplify({
      simplifier: MeshoptSimplifier,
      ratio: house ? 0.4 : van ? 0.25 : 0.045,
      error: house ? 0.001 : van ? 0.002 : 0.009,
    }),
    prune(),
  );
  for (const tex of root.listTextures()) {
    const image = sharp(tex.getImage());
    const alpha = (await image.metadata()).hasAlpha;
    const size = house ? 512 : van ? 1024 : 896;
    image.resize(size, size, { fit: "inside", withoutEnlargement: true });
    tex
      .setImage(
        await (
          alpha
            ? image.png({ palette: true })
            : image.jpeg({ quality: 90, mozjpeg: true })
        ).toBuffer(),
      )
      .setMimeType(alpha ? "image/png" : "image/jpeg");
  }
  const dest = `${dir}/mobile/${name}`;
  await io.write(dest, doc);
  console.log(
    dest,
    statSync(dest).size,
    root
      .listMeshes()
      .flatMap((m) => m.listPrimitives())
      .reduce((n, p) => n + p.getIndices().getCount() / 3, 0),
  );
}
