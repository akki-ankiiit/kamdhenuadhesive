import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "content/case-studies");

const meta: Record<string, { folder: "adhesives" | "specialty" | "grouts"; image: string; alt: string }> = {
  "01": { folder: "adhesives", image: "/images/applications/slabs.webp", alt: "Large-format tiles on a floor" },
  "02": { folder: "adhesives", image: "/images/applications/walls.webp", alt: "Tiled bathroom wall" },
  "03": { folder: "adhesives", image: "/images/applications/facades.webp", alt: "Tiled exterior facade" },
  "04": { folder: "specialty", image: "/images/applications/stone.webp", alt: "Natural stone floor" },
  "05": { folder: "grouts", image: "/images/applications/joints.webp", alt: "Tile joints" },
  "06": { folder: "adhesives", image: "/images/applications/flooring.webp", alt: "Interior tile flooring" },
  "07": { folder: "grouts", image: "/images/bath.webp", alt: "Tiled bathroom" },
  "08": { folder: "specialty", image: "/images/marble.webp", alt: "Polished marble floor" },
};

export type CaseStudy = {
  slug: string;
  title: string;
  folder: "adhesives" | "specialty" | "grouts";
  image: string;
  alt: string;
  snapshot: string[];
  summary: string;
  sections: { heading: string; lines: string[] }[];
};

export function getCaseStudies(): CaseStudy[] {
  return readdirSync(DIR)
    .filter((f) => /^\d\d-.*\.md$/.test(f))
    .sort()
    .map((f) => {
      const id = f.slice(0, 2);
      const text = readFileSync(join(DIR, f), "utf8");
      const title = text.match(/^# (.+)$/m)![1];
      const sections = text
        .split(/^## /m)
        .slice(1)
        .map((block) => {
          const [heading, ...rest] = block.split("\n");
          let lines = rest.filter((l) => l.trim());
          if (lines.length && !lines.some((l) => /^(- |\d+\. )/.test(l))) lines = [lines.join(" ")];
          return { heading: heading.trim(), lines };
        });
      const snapshot = sections.find((s) => s.heading === "Project snapshot")?.lines ?? [];
      const summary = sections.find((s) => s.heading === "Challenge")?.lines[0] ?? "";
      const m = meta[id] ?? meta["01"];
      return {
        slug: f.slice(3, -3),
        title,
        ...m,
        snapshot,
        summary,
        sections: sections.filter((s) => s.heading !== "Project snapshot"),
      };
    });
}
