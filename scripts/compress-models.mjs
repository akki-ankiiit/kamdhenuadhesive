// Sculta checks the uncompressed props. Keep original bytes for the renderer:
// re-exporting would bake the wheel hierarchy and change normals/texture maps.
import { loadSculta } from "sculta-3d";
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  brotliCompressSync,
  brotliDecompressSync,
  gzipSync,
  gunzipSync,
  constants,
} from "node:zlib";

const files = readdirSync("public", { recursive: true }).filter(
  (f) =>
    f.endsWith(".glb") && f !== "models/mobile-van/Kamdhenu Mobile Van.glb",
);
const engine = await loadSculta();
let original = 0,
  packed = 0;
for (const name of files) {
  const path = `public/${name}`;
  const data = readFileSync(path);
  const journey =
    name.startsWith("models/mobile-van/") || /^models\/mobile\/(van|house)\.glb$/.test(name);
  const output = journey ? path.replace(/\.glb$/, ".bin") : path + ".br";
  const decode = journey ? gunzipSync : brotliDecompressSync;
  let bytes = existsSync(output) ? readFileSync(output) : null;
  if (!bytes || !decode(bytes).equals(data)) {
    bytes = journey
      ? gzipSync(data, { level: 9 })
      : brotliCompressSync(data, {
          params: { [constants.BROTLI_PARAM_QUALITY]: 7 },
        });
    const decoded = decode(bytes);
    if (!decoded.equals(data)) throw Error(`Round trip failed: ${name}`);
    if (/^models\/mobile-van\/(k\d+|grout)\.glb$/.test(name)) {
      const session = engine.createSession();
      try {
        session.insertAsset("pack.glb", decoded);
        const { parts } = session.eval('pack = load("pack.glb")', {
          strict: false,
        });
        if (!parts.pack?.tris || parts.pack.nan_verts)
          throw Error(`Invalid geometry: ${name}`);
        console.log(`Sculta: ${name} ${parts.pack.tris} triangles`);
      } finally {
        session.free();
      }
    }
    writeFileSync(output, bytes);
  }
  original += data.length;
  packed += bytes.length;
}
console.log(`${files.length} lossless GLBs: ${original} → ${packed} bytes`);
