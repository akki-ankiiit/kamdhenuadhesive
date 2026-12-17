import { studies } from "@/library";
import { Related } from "@/Interactive";
import Figures from "@/Figures";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: studies.find((p) => p.slug === slug)?.name };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const s = studies.find((a) => a.slug === slug);
  if (!s) notFound();
  return (
    <article className="wrap section split detail">
      <div>
        <Link href="/research">All research</Link>
        <h1>{s.name}</h1>
        <h3>Research objective</h3>
        <p>{s.objective}</p>
        <h3>Methodology</h3>
        <p>{s.method}</p>
        {s.results && (
          <>
            <h3>Measured results</h3>
            <p>{s.results}</p>
          </>
        )}
        <h3>Related products</h3>
        <Related ids={s.ids} />
      </div>
      {s.diagram ? (
        <Image src={s.diagram} alt={s.name} width={640} height={512} />
      ) : (
        <Figures index={studies.indexOf(s)} />
      )}
    </article>
  );
}
