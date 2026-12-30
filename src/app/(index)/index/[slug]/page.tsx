import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { POSTS, fmtPostDate, getArticles, getPost, getPosts, isArticle, type PostBlock } from "@/lib/updates";
import { Rich, plain } from "../../rich";
import { getLang } from "@/lib/site/get-lang";
import { Cover, PostCard } from "../../post-card";
import { ShareButton, Toc } from "./toc";

export function generateStaticParams() {
  return [...POSTS, ...getArticles()].map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/index/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug, await getLang());
  if (!post) return {};
  const url = `/index/${post.slug}`;
  return {
    title: { absolute: `${post.seoTitle ?? post.title} · HubScan` },
    description: plain(post.summary),
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.seoTitle ?? post.title,
      description: plain(post.summary),
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author],
    },
  };
}

function Block({ b }: { b: PostBlock }) {
  if ("p" in b)
    return (
      <p>
        <Rich text={b.p} />
      </p>
    );
  if ("list" in b)
    return (
      <ul className="grid list-disc gap-2 pl-5 marker:text-muted-foreground">
        {b.list.map((t) => (
          <li key={t}>
            <Rich text={t} />
          </li>
        ))}
      </ul>
    );
  if ("callout" in b)
    return (
      <figure className="-mx-1 my-4 border-l-2 border-foreground py-1 pl-5 sm:-mx-6 sm:pl-6">
        <blockquote className="text-[22px] leading-[1.35] font-medium tracking-[-0.02em]">
          <Rich text={b.callout} />
        </blockquote>
      </figure>
    );
  return (
    <figure className="my-2">
      <div className="overflow-x-auto">
        <table className="w-full text-[14px] leading-6">
          <thead>
            <tr className="border-b">
              {b.table.head.map((h) => (
                <th key={h} className="py-2 pr-4 text-left font-normal text-muted-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {b.table.rows.map((r) => (
              <tr key={r.join()} className="border-b">
                {r.map((c, i) => (
                  <td key={i} className="py-2.5 pr-4">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {b.table.caption && <figcaption className="mt-2 text-[14px] leading-6 text-muted-foreground">{b.table.caption}</figcaption>}
    </figure>
  );
}

export default async function PostPage({ params }: PageProps<"/index/[slug]">) {
  const lang = await getLang();
  const en = lang === "en";
  const post = getPost((await params).slug, lang);
  if (!post) notFound();
  const article = isArticle(post.slug);
  // artigos sugerem outros artigos da mesma categoria primeiro
  const pool = article ? getArticles() : getPosts(lang);
  const more = [...pool.filter((p) => p.slug !== post.slug && p.category === post.category), ...pool.filter((p) => p.slug !== post.slug && p.category !== post.category)].slice(0, 3);
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://archray.com.br";
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: plain(post.summary),
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      inLanguage: "pt-BR",
      author: { "@type": "Organization", name: post.author, url: base },
      publisher: { "@type": "Organization", name: "HubScan", url: base, logo: { "@type": "ImageObject", url: `${base}/icon.png` } },
      mainEntityOfPage: `${base}/index/${post.slug}`,
      keywords: post.keywords?.join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "HubScan", item: base },
        { "@type": "ListItem", position: 2, name: "Guias e novidades", item: `${base}/index` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${base}/index/${post.slug}` },
      ],
    },
    ...(post.faq?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a) } })),
          },
        ]
      : []),
  ];

  return (
    <article className="hub-prose px-5 pb-24 sm:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* cabeçalho centralizado */}
      <header className="-mx-5 -mt-[14px] bg-(--hub-orange) px-5 pt-16 pb-14 sm:-mx-8 sm:px-8">
        <div className="mx-auto max-w-[1100px]">
        <p className="hub-eyebrow flex flex-wrap gap-x-6">
          <Link href="/index" className="underline underline-offset-4">
            {post.category}
          </Link>
          <span>{fmtPostDate(post.date, "long", lang)}</span>
        </p>
        <h1 className="hub-serif mt-5 max-w-[22ch] text-[clamp(38px,4.8vw,70px)] leading-[1.02]">{post.title}</h1>
        <p className="mt-6 max-w-[56ch] text-[18px] leading-[1.45] font-medium sm:text-[21px]">{post.summary}</p>
        <Cover slug={post.slug} title={post.title} image={post.image} imageAlt={post.imageAlt} aspect="aspect-[21/9]" className="mt-10" priority />
        <div className="mt-6 flex items-center justify-between text-[14.5px] font-semibold">
          <span>{post.author}</span>
          <ShareButton title={post.title} lang={lang} />
        </div>
        </div>
      </header>

      {/* sumário fixo à esquerda + texto numa coluna estreita */}
      <div className="mx-auto mt-14 grid max-w-[1100px] gap-10 lg:grid-cols-[180px_minmax(0,600px)] lg:justify-center lg:gap-16">
        <Toc items={[...post.sections.map((s) => ({ id: s.id, title: s.title })), ...(post.faq?.length ? [{ id: "perguntas", title: "Perguntas frequentes" }] : [])]} label={en ? "On this page" : "Nesta página"} />
        <div className="a-serif grid gap-6 text-[19px] leading-[1.6]">
          {post.intro.map((t) => (
            <p key={t}>
              <Rich text={t} />
            </p>
          ))}
          {post.sections.map((s) => (
            <section key={s.id} id={s.id} className="grid scroll-mt-24 gap-6">
              <h2 className="mt-8 text-[26px] leading-[1.25]">{s.title}</h2>
              {s.blocks.map((b, i) => (
                <Block key={i} b={b} />
              ))}
            </section>
          ))}
          {post.faq?.length ? (
            <section id="perguntas" className="grid scroll-mt-24 gap-5">
              <h2 className="mt-8 text-[26px] leading-[1.25]">Perguntas frequentes</h2>
              {post.faq.map((f) => (
                <div key={f.q} className="grid gap-2">
                  <h3 className="font-sans text-[17px] font-semibold leading-snug">{f.q}</h3>
                  <p>
                    <Rich text={f.a} />
                  </p>
                </div>
              ))}
            </section>
          ) : null}
          {article && (
            <aside className="mt-6 rounded-[20px] bg-(--hub-peach) p-7 font-sans sm:p-9">
              <p className="hub-serif text-[30px] leading-[1.05]">Faça o mapa de danos no HubScan</p>
              <p className="mt-3 max-w-[46ch] text-[16px] leading-6 font-medium">Vista em escala a partir de foto, danos medidos, orçamento e laudo no mesmo projeto.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contato" className="hub-btn hub-btn-sm">
                  Pedir acesso
                </Link>
                <Link href="/plataforma" className="hub-btn hub-btn-sm hub-btn-ghost">
                  Ver a plataforma
                </Link>
              </div>
            </aside>
          )}

          <div className="mt-12 grid gap-8 border-t pt-8 text-[14px] leading-6">
            <div>
              <Link href="/index" className="inline-flex rounded-full bg-muted px-3 py-1 font-medium">
                {new Date(`${post.date}T12:00:00`).getFullYear()}
              </Link>
            </div>
            <div>
              <h2 className="text-muted-foreground">{en ? "Author" : "Autor"}</h2>
              <p className="mt-1">{post.author}</p>
            </div>
            {post.notes && (
              <div>
                <h2 className="text-muted-foreground">{en ? "Notes" : "Notas"}</h2>
                <ol className="mt-2 grid gap-3">
                  {post.notes.map((n, i) => (
                    <li key={n} className="grid grid-cols-[20px_1fr]">
                      <span className="text-muted-foreground">{i + 1}</span>
                      <p>{n}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mx-auto mt-24 max-w-[1100px] border-t pt-8">
          <h2 className="text-[13.5px] font-bold">{en ? "Keep reading" : "Continuar lendo"}</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {more.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
