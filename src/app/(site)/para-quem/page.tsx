import type { Metadata } from "next";
import { Check } from "lucide-react";
import { AUDIENCES } from "@/lib/hub/audiences";
import { PageHero } from "@/components/hub/blocks";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Para quem",
  description: "HubScan para restauro, escritórios de arquitetura, engenharia e patologia, inspeção predial, construtoras e perícias.",
  alternates: { canonical: "/para-quem" },
};

export default function ParaQuemPage() {
  return (
    <>
      <PageHero eyebrow="Para quem" title="Cada trabalho pede um documento. O mapa é o mesmo." text="Veja como o HubScan entra na rotina de quem vistoria, projeta, orça ou assina." />
      <nav aria-label="Áreas" className="border-b border-(--hub-fog)">
        <ul className="hub-wrap hub-scroll flex gap-2 overflow-x-auto py-5">
          {AUDIENCES.map((a) => (
            <li key={a.id} className="shrink-0">
              <a href={`#${a.id}`} className="hub-chip">
                {a.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="hub-wrap grid gap-20 py-20 lg:gap-28 lg:py-28">
        {AUDIENCES.map((a, i) => (
          <section key={a.id} id={a.id} className="grid scroll-mt-28 items-center gap-9 lg:grid-cols-2 lg:gap-20">
            <div className={cn("rounded-[20px] p-[7%]", i % 2 && "lg:order-2")} style={{ background: a.color }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt="" loading={i ? "lazy" : "eager"} className="aspect-[4/3] w-full rounded-[14px] object-cover" style={{ objectPosition: a.pos }} />
            </div>
            <div>
              <p className="hub-eyebrow">{a.tag}</p>
              <h2 className="hub-serif hub-h2 mt-4">{a.title}</h2>
              <p className="mt-5 max-w-[50ch] text-[17.5px] leading-[1.5] font-medium">{a.lead}</p>
              <ul className="mt-7 grid gap-3.5 border-t border-(--hub-line) pt-6">
                {a.does.map((d) => (
                  <li key={d} className="flex gap-3 text-[16px] leading-6 font-semibold">
                    <Check aria-hidden className="mt-1 size-4 shrink-0" strokeWidth={3} /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
