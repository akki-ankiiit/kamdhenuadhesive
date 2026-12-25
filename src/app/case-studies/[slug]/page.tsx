import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCaseStudies } from "@/caseStudies";
import { CaseCard, folderName } from "../CaseCard";
import "../case-studies.css";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => getCaseStudies().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: getCaseStudies().find((s) => s.slug === slug)?.title };
}

const bold = (s: string) =>
  s.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
const clean = (l: string) => l.replace(/^(- |\d+\. )/, "");
const fact = (l: string): [string, string] => {
  const m = clean(l).match(/^\*\*(.+?):\*\*\s*(.+)$/);
  return m ? [m[1], m[2]] : ["", clean(l)];
};

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = getCaseStudies();
  const s = all.find((c) => c.slug === slug);
  if (!s) notFound();
  const more = all.filter((c) => c.slug !== slug && c.folder === s.folder).concat(all.filter((c) => c.slug !== slug && c.folder !== s.folder)).slice(0, 3);
  return (
    <main data-bg="light" className="cs">
      <Link href="/case-studies" className="cs-back">
        <ArrowLeft /> All case studies
      </Link>
      <div className="cs-hero">
        <span className="cs-tag">{folderName[s.folder]}</span>
        <h1>{s.title}</h1>
        <p>{s.summary}</p>
      </div>
      <div className="cs-img cs-cover">
        <Image fill priority src={s.image} alt={s.alt} sizes="(max-width:1240px) 90vw,1240px" />
      </div>
      <div className="cs-body">
        <aside className="cs-snap">
          <h2>Project <em>snapshot</em></h2>
          <dl>
            {s.snapshot.map((l) => {
              const [k, v] = fact(l);
              return (
                <div key={l}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              );
            })}
          </dl>
        </aside>
        <div className="cs-text">
          {s.sections.map((sec) => {
            const list = sec.lines.every((l) => /^(- |\d+\. )/.test(l));
            const List = /^\d+\. /.test(sec.lines[0] ?? "") ? "ol" : "ul";
            return (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                {list ? (
                  <List>
                    {sec.lines.map((l) => (
                      <li key={l}>{bold(clean(l))}</li>
                    ))}
                  </List>
                ) : (
                  sec.lines.map((l) => <p key={l}>{bold(l)}</p>)
                )}
              </section>
            );
          })}
          <p className="cs-note">Illustrative scenario with sample content. Not a customer reference.</p>
        </div>
      </div>
      <section className="cs-related">
        <h2>More <em>case studies</em></h2>
        <div className="cs-grid">
          {more.map((c) => (
            <CaseCard key={c.slug} s={c} />
          ))}
        </div>
      </section>
    </main>
  );
}
