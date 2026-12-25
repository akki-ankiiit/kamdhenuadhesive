import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { articles, studies } from "./library";
import { products, resources } from "./content";
import { Logo } from "./Home";
import Figures from "./Figures";
export function Articles() {
  return (
    <section data-bg="light" className="wrap section">
      <h2>Ideas and <em>insights</em></h2>
      <div className="magazine">
        {articles.map((a) => (
          <Link key={a.slug} href={"/articles/" + a.slug}>
            <div>
              <Image
                fill
                src={`/images/${a.photo}.webp`}
                sizes="(max-width:760px) 90vw,50vw"
                alt=""
              />
            </div>
            <p>{a.date} · 1 min read</p>
            <h3>{a.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Research() {
  return (
    <section data-bg="light" className="wrap section">
      <h2>Research behind <em>every formulation</em></h2>
      <p>Explore the test methods used to evaluate adhesives and grouts.</p>
      <div className="studies">
        {studies.map((s, i) => (
          <article key={s.slug}>
            <Figures index={i} />
            <Link href={"/research/" + s.slug}>
              {s.name}
              <ArrowUpRight />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer data-bg="dark" data-cursor="dark">
      <div className="wrap">
        <div className="footTop">
          <h2>Let’s build <em>better together</em></h2>
          <Link href="/contact" className="btn orange">
            Contact us
          </Link>
        </div>
        <div className="columns">
          <Logo />
          <div>
            <Link href="/#products">Products</Link>
            {products.map((p) => (
              <Link key={p.slug} href={"/products/" + p.slug}>
                {p.name}
              </Link>
            ))}
          </div>
          <div>
            
            <Link href="/#applications">Applications</Link>
            <Link href="/contact">Contact us</Link>
            <a href="mailto:support@patcorn.in?subject=Kamdhenu%20dealer%20enquiry">
              Dealer enquiry
            </a>
            <a href="https://www.kamdhenulimited.com/">Kamdhenu Group</a>
          </div>
          <div>
            <Link href="/calculator">Coverage calculator</Link>
            {resources.map(([name, url]) => (
              <Link href={url} key={url}>
                {name}
              </Link>
            ))}
          </div>
          <div>
            <a href="https://www.linkedin.com/company/kamdhenu-adhesive/">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/kamdhenu_limited_official/">
              Instagram
            </a>
            <a href="https://www.facebook.com/kamdhenulimited">Facebook</a>
            <a href="https://www.youtube.com/channel/UCHMt1f4gVR2Dt3nabqrscHQ">
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
