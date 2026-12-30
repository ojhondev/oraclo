import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AUDIENCES } from "@/lib/hub/audiences";
import { PageHero } from "@/components/hub/blocks";
import { PainWall } from "@/components/hub/sections";

export const metadata: Metadata = {
  title: "Para quem",
  description: "HubScan para restauro, escritórios de arquitetura, engenharia e patologia, inspeção predial, construtoras e perícias.",
  alternates: { canonical: "/para-quem" },
};

export default function ParaQuemPage() {
  return (
    <>
      <PageHero eyebrow="Para quem" title={["Cada trabalho pede um documento.", "O mapa é o mesmo."]} text="Escolha a sua área e veja como o HubScan entra na rotina." cta={false} />
      <ul className="hub-wrap grid gap-5 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:py-20">
        {AUDIENCES.map((a) => (
          <li key={a.id}>
            <Link href={`/para-quem/${a.id}`} className="group flex h-full flex-col rounded-[20px] p-3" style={{ background: a.color }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.img} alt="" className="aspect-[4/3] w-full rounded-[12px] object-cover" style={{ objectPosition: a.pos }} />
              <span className="flex flex-1 flex-col p-5">
                <span className="hub-serif text-[32px] leading-[1.02]">{a.title}</span>
                <span className="mt-3 text-[16px] leading-[1.45] font-medium">{a.short}</span>
                <span className="mt-auto flex items-center justify-between pt-7 text-[17px] font-semibold">
                  Saiba mais <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <PainWall />
    </>
  );
}
