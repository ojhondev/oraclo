"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type AiItem = { title: string; text: string; color: string; visual: React.ReactNode };

/** Quatro cartões da IA; o escolhido troca a tela ao lado. */
export function AiCards({ items, href }: { items: AiItem[]; href: string }) {
  const [on, setOn] = useState(0);
  const it = items[on]!;
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div>
        <p className="hub-eyebrow">IA do HubScan</p>
        <h2 className="hub-sans-h mt-5 max-w-[17ch]">A IA faz a parte que cansa os seus olhos</h2>
        <p className="mt-5 max-w-[48ch] text-[17px] leading-[1.5] font-medium text-white/90">Procurar mancha, contornar vértice, copiar janela. Entregue isso para ela e fique com o que pede experiência: decidir o que o imóvel precisa.</p>
        <ul className="mt-9 grid gap-4 sm:grid-cols-2">
          {items.map((x, i) => (
            <li key={x.title}>
              <button
                type="button"
                aria-pressed={i === on}
                onClick={() => setOn(i)}
                onMouseEnter={() => setOn(i)}
                className={cn("flex h-full w-full flex-col items-start justify-start rounded-[10px] border p-6 text-left transition-colors", i === on ? "border-white/60 bg-white/10" : "border-white/25 hover:border-white/50")}
              >
                <span className="hub-serif hub-h3 block">{x.title}</span>
                <span className="mt-2.5 block text-[15px] leading-[1.45] font-medium text-white/85">{x.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={href} className="hub-btn hub-btn-line mt-9">
          Conhecer a IA
        </Link>
      </div>
      <div aria-hidden className="relative aspect-square overflow-hidden rounded-[20px] transition-colors duration-500 lg:aspect-[1/1.06]" style={{ background: it.color }}>
        <div key={on} className="hub-in absolute inset-0">
          {it.visual}
        </div>
      </div>
    </div>
  );
}
