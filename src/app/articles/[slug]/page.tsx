import { articles } from "@/library";
import { Related } from "@/Interactive";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () =>
  articles.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: articles.find((p) => p.slug === slug)?.title };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = articles.find((a) => a.slug === slug);
  if (!item) notFound();
  return (
    <article className="wrap section prose">
      <Link href="/articles">All articles</Link>
      <h1>{item.title}</h1>
      <p>{item.date} · 1 min read</p>
      <Image
        width={1100}
        height={640}
        src={`/images/${item.photo}.webp`}
        alt=""
      />
      {item.sections.map(([heading, body]) => (
        <div key={heading}>
          <h3>{heading}</h3>
          <p>{body}</p>
        </div>
      ))}
      <h3>Related products</h3>
      <Related ids={item.ids} />
    </article>
  );
}
