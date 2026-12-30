import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FEATURES, featureBy } from "@/lib/hub/features";
import { Faq, PageHero } from "@/components/hub/blocks";
import { FeatureVisual } from "@/components/hub/feature-visual";
import { BeforeAfter, Integrations, KeepExploring } from "@/components/hub/sections";
import { cn } from "@/lib/utils";

export const dynamicParams = false;
export const generateStaticParams = () => FEATURES.map((f) => ({ slug: f.slug }));

export async function generateMetadata({ params }: PageProps<"/recursos/[slug]">): Promise<Metadata> {
  const f = featureBy((await params).slug);
  return f ? { title: f.menu, description: f.lead, alternates: { canonical: `/recursos/${f.slug}` } } : {};
}

export default async function RecursoPage({ params }: PageProps<"/recursos/[slug]">) {
  const f = featureBy((await params).slug);
  if (!f) notFound();
  return (
    <>
      <PageHero eyebrow={f.eyebrow} title={f.title} text={f.lead}>
        <FeatureVisual panel={f.panel} color={f.color} className="aspect-[4/5] sm:aspect-[2/1]" />
      </PageHero>
      <section className="hub-wrap grid gap-20 py-20 lg:gap-28 lg:py-28">
        {f.points.map((p, i) => (
          <div key={p.title} className={cn("grid items-center gap-9 lg:gap-20", i % 2 ? "lg:grid-cols-[1fr_0.82fr]" : "lg:grid-cols-[0.82fr_1fr]")}>
            <div className={cn(i % 2 && "lg:order-2")}>
              <h2 className="hub-sans-h">{p.title}</h2>
              <p className="mt-5 max-w-[46ch] text-[17.5px] leading-[1.5] font-medium">{p.text}</p>
            </div>
            <FeatureVisual panel={p.panel} color={f.color} />
          </div>
        ))}
      </section>
      <section className="hub-wrap pb-20 lg:pb-28">
        <BeforeAfter before={f.before} after={f.after} />
      </section>
      <Integrations />
      <section className="hub-wrap grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:pt-28 lg:pb-10">
        <h2 className="hub-serif hub-h2">Dúvidas sobre {f.menu.startsWith("IA") ? "a IA" : f.menu.toLowerCase()}</h2>
        <Faq items={f.faq} />
      </section>
      <KeepExploring
        items={f.related.map((s) => {
          const r = featureBy(s)!;
          return { href: `/recursos/${r.slug}`, title: r.menu, text: r.lead, color: r.color };
        })}
      />
    </>
  );
}
