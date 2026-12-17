import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCaseStudies } from "@/caseStudies";
import { CaseCard } from "./CaseCard";
import "./case-studies.css";

export const metadata = { title: "Case studies" };

export default function Page() {
  const studies = getCaseStudies();
  return (
    <main data-bg="light" className="cs">
      <Link href="/" className="cs-back">
        <ArrowLeft /> Back to home
      </Link>
      <div className="cs-head">
        <span className="cs-tag">Case studies</span>
        <h1>
          Right product, <em>right surface.</em>
        </h1>
        <p>
          How Kamdhenu tile adhesives, grouts and stone care products solve common problems on floors, walls and
          facades. Sample content for now.
        </p>
      </div>
      <div className="cs-grid">
        {studies.map((s) => (
          <CaseCard key={s.slug} s={s} />
        ))}
      </div>
    </main>
  );
}
