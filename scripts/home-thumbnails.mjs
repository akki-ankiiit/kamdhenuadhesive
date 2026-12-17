import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

// Keep the large editorial images for detail pages. Render small copies for
// the 270px folder covers, 320px video cards and hover photographs.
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
for (let i = 1; i <= 6; i++)
  await thumbnail(`video-tiles/${i}.jpg`, `tile-${i}.webp`, 720);
