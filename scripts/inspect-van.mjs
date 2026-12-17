// Inspection report for a GLB: size, counts, materials, bounds and the node hierarchy with bounds.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { getBounds } from "@gltf-transform/functions";
import { MeshoptDecoder } from "meshoptimizer";
import fs from "node:fs";

await MeshoptDecoder.ready;
const file =
  process.argv[2] ?? "public/models/mobile-van/Kamdhenu Mobile Van.glb";
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const d = await io.read(file);
const root = d.getRoot();
const f = (a) => a.map((x) => +x.toFixed(3)).join(", ");
console.log("file size", (fs.statSync(file).size / 1e6).toFixed(2), "MB");
console.log(
  "extensions",
  root.listExtensionsUsed().map((e) => e.extensionName),
);
console.log(
  "animations",
  root
    .listAnimations()
    .map((a) => `${a.getName()}(${a.listChannels().length} ch)`),
);
let tris = 0;
let verts = 0;
for (const m of root.listMeshes())
  for (const p of m.listPrimitives()) {
    tris +=
      (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3;
    verts += p.getAttribute("POSITION").getCount();
  }
console.log(
  "meshes",
  root.listMeshes().length,
  "triangles",
  tris,
  "vertices",
  verts,
  "nodes",
  root.listNodes().length,
);
console.log(
  "textures",
  root
    .listTextures()
    .map((t) => `${t.getName()} ${t.getMimeType()} ${t.getSize()}`),
);
console.log(
  "materials",
  root
    .listMaterials()
    .map(
      (m) =>
        `${m.getName()} [${m.getBaseColorFactor().map((x) => +x.toFixed(2))}]${m.getBaseColorTexture() ? " tex" : ""}${m.getAlphaMode() !== "OPAQUE" ? " " + m.getAlphaMode() : ""}`,
    ),
);
const b = getBounds(root.listScenes()[0]);
console.log(
  "Scenes:",
  root.listScenes().map((s) => s.getName()),
);
const van = root
  .listScenes()[0]
  .listChildren()
  .find((n) => n.getName().startsWith("VAN"));
if (van) {
  const parts = van
    .listChildren()
    .filter((n) => !/^01.*elephant|^02.*strength|^05.*Bonnet/.test(n.getName()))
    .map((n) => getBounds(n));
  const min = [0, 1, 2].map((i) => Math.min(...parts.map((b) => b.min[i])));
  const max = [0, 1, 2].map((i) => Math.max(...parts.map((b) => b.max[i])));
  console.log(
    "Vehicle without studio and unplaced print planes (X,Y,Z metres):",
    f(min),
    "to",
    f(max),
    "size",
    f(max.map((x, i) => x - min[i])),
  );
}
console.log(
  "scene bounds min",
  f(b.min),
  "max",
  f(b.max),
  "size",
  f(b.max.map((x, i) => x - b.min[i])),
);
const walk = (n, depth) => {
  const m = n.getMesh();
  const bb = m ? getBounds(n) : null;
  console.log(
    "  ".repeat(depth) + n.getName(),
    m ? `[mesh ${m.getName()}: ${f(bb.min)} .. ${f(bb.max)}]` : "",
    `t(${f(n.getTranslation())})`,
    `r(${f(n.getRotation())})`,
    `s(${f(n.getScale())})`,
  );
  n.listChildren().forEach((c) => walk(c, depth + 1));
};
root
  .listScenes()[0]
  .listChildren()
  .forEach((n) => walk(n, 0));
