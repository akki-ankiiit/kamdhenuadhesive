import { products, applications } from "@/content";
import { Pack } from "@/Home";
import { Documents } from "@/Interactive";
import { notFound } from "next/navigation";
import Link from "next/link";
export const generateStaticParams = () =>
  products.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: products.find((p) => p.slug === slug)?.name };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <section data-bg="light" className="wrap section split detail">
      <div className="productArt">
        <Pack slug={p.slug} />
      </div>
      <div>
        <Link href="/#products">All products</Link>
        <h1>{p.name}</h1>
        <p>
          {p.description} Available in {p.weight} packs.
        </p>
        <h3>Applications</h3>
        <p>
          {applications
            .filter((a) => a.ids.includes(slug))
            .map((a) => a.name)
            .join(", ")}
        </p>
        <Documents p={p} />
        <a
          className="btn"
          href={`/documents/${slug}-pack.pdf`}
          target="_blank"
          rel="noopener"
        >
          View pack guide (PDF)
        </a>
      </div>
    </section>
  );
}
