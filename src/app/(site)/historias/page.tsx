import type { Metadata } from "next";
import Link from "next/link";
import { getStories } from "@/lib/site/stories";
import { PageHero } from "@/components/hub/blocks";

export const metadata: Metadata = {
  title: "Casos",
  description: "Diagnósticos de edificações montados no HubScan, com os dados e as imagens usados.",
  alternates: { canonical: "/historias" },
};

export default function HistoriasPage() {
  return (
    <>
      <PageHero eyebrow="Casos" title={["Imóveis reais,", "da foto ao orçamento."]} text="Cada caso mostra os dados e as imagens usados, com os créditos." cta={false} />
      <ul className="hub-wrap grid gap-16 py-20">
        {getStories("pt").map((s) => (
          <li key={s.slug}>
            <Link href={`/historias/${s.slug}`} className="group grid items-center gap-9 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.cover} alt={s.coverAlt} className="aspect-[4/3] w-full rounded-[20px] object-cover" />
              <span>
                <span className="hub-eyebrow block">{s.place}</span>
                <span className="hub-serif hub-h2 mt-4 block group-hover:underline group-hover:decoration-2 group-hover:underline-offset-8">{s.title}</span>
                <span className="mt-5 block max-w-[52ch] text-[17px] leading-[1.5] font-medium">{s.summary}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
