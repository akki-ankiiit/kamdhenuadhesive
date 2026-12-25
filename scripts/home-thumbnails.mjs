import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

// Keep the large editorial images for detail pages. Render small copies for
// the folder covers and application photographs.
const dir = "public/images/home";
mkdirSync(`${dir}/applications`, { recursive: true });
async function thumbnail(src, dest, width) {
  await sharp(`public/images/${src}`)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 85, effort: 6 })
    .toFile(`${dir}/${dest}`);
}
for (const file of ["bath.webp", "marble.webp", "joints.webp", "facade.webp"])
  await thumbnail(file, file, 600);
for (const file of readdirSync("public/images/applications").filter((f) =>
  f.endsWith(".webp"),
))
  await thumbnail(`applications/${file}`, `applications/${file}`, 1024);
