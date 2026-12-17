import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/caseStudies";

export const folderName = {
  adhesives: "Tile adhesives",
  specialty: "Stone care",
  grouts: "Grouts",
} as const;

export function CaseCard({ s }: { s: CaseStudy }) {
  return (
    <Link href={"/case-studies/" + s.slug} className="cs-card">
      <div className="cs-img">
        <Image fill src={s.image} alt={s.alt} sizes="(max-width:640px) 90vw,(max-width:1000px) 45vw,400px" />
      </div>
      <span className="cs-tag">{folderName[s.folder]}</span>
      <h3>{s.title}</h3>
      <p>{s.summary}</p>
      <span className="cs-more">
        Read case study <ArrowRight />
      </span>
    </Link>
  );
}
