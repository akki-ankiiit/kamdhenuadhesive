// Small, distant props: retain the original UVs and printed artwork.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { simplify, prune, weld, dequantize } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
for (const slug of ["k60", "k80", "k90", "grout"]) {
  const doc = await io.read(`public/models/web/${slug}.glb`);
  const root = doc.getRoot();
  for (const ext of root.listExtensionsUsed())
    if (ext.extensionName === "EXT_meshopt_compression") ext.dispose();
  for (const m of root.listMaterials())
    m.setNormalTexture(null).setMetallicRoughnessTexture(null);
  await doc.transform(
    dequantize(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.012, error: 0.035 }),
    prune(),
  );
  for (const t of root.listTextures())
    t.setImage(
      await sharp(t.getImage())
        .resize(384, 384, { fit: "inside" })
        .jpeg()
        .toBuffer(),
    ).setMimeType("image/jpeg");
  await io.write(`public/models/mobile-van/${slug}.glb`, doc);
}
