// Renders every TDS PDF to page images for the flip book. Needs poppler's pdftoppm.
// Run after replacing a PDF, and keep `tdsPages` in src/content.ts in step.
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const sheets = {
  k40: "K40_TDS.pdf",
  k50: "K50_TDS.pdf",
  k60: "K60_TDS.pdf",
  k70: "K70_TDS.pdf",
  k80: "K80_TDS.pdf",
  k90: "K90_TDS.pdf",
  "kamdhenu-x": "Kamdhenu_X_TDS.pdf",
  shinex: "ShineX TDS.pdf",
  grout: "Tile_Grout_TDS.pdf",
  infinia: "Infinia_TDS.pdf",
  // Pack label, used until CrystalX has a data sheet.
  crystalx: "../../documents/crystalx-pack.pdf",
};

await Promise.all(Object.entries(sheets).map(async ([slug, pdf]) => {
  const temp = mkdtempSync(join(tmpdir(), "tds-"));
  const out = `public/documents/tds/${slug}`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await run("pdftoppm", ["-q", "-r", "250", "-png", `public/models/pdf/${pdf}`, join(temp, "p")]);
  const pages = readdirSync(temp).sort();
  for (const [i, page] of pages.entries())
    await sharp(join(temp, page))
      .resize(1600)
      .webp({ quality: 82 })
      .toFile(`${out}/${i + 1}.webp`);
  rmSync(temp, { recursive: true });
  console.log(slug, pages.length);
}));
