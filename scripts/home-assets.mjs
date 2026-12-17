// Generate the homepage render copies from the existing gallery and compact models.
// Run after mobile-models.mjs when updating artwork; prebuild adds Brotli sidecars.
import { mkdirSync, readdirSync } from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, textureCompress } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";

const dest = "public/models/home";
mkdirSync(dest, { recursive: true });
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
for (const file of readdirSync("public/models/mobile")) {
  if (!file.endsWith(".glb") || file === "van.glb") continue;
  const doc = await io.read(`public/models/mobile/${file}`);
  await doc.transform(
    textureCompress({ encoder: sharp, targetFormat: "webp", quality: 87 }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
  );
  await io.write(`${dest}/${file}`, doc);
}

// Use the same row-major cover crop as the shader. The complete texture stays
// below the 4096px GPU limit, including its border and sampling gutters.
const width = 352,
  height = 498,
  pad = 4;
const files = readdirSync("public/images/kamdhenu")
  .filter((f) => /^\d+\.webp$/.test(f))
  .sort();
const cols = Math.ceil(Math.sqrt(files.length));
const rows = Math.ceil(files.length / cols);
const cells = [];
for (const [i, file] of files.entries()) {
  const input = await sharp(`public/images/kamdhenu/${file}`)
    .resize(width - pad * 2, height - pad * 2, { fit: "cover" })
    .extend({
      top: pad - 1,
      bottom: pad - 1,
      left: pad - 1,
      right: pad - 1,
      background: "#e9e7e1",
    })
    .png()
    .toBuffer();
  cells.push({
    input,
    left: (i % cols) * width + 1,
    top: Math.floor(i / cols) * height + 1,
  });
}
await sharp({
  create: {
    width: cols * width,
    height: rows * height,
    channels: 3,
    background: "#aeaeac",
  },
})
  .composite(cells)
  .webp({ quality: 84, effort: 6 })
  .toFile("public/images/why-gallery.webp");
