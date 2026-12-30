"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export type Slice = { label: string; title: string; text: string; bg: string; dark?: boolean; visual: React.ReactNode };

/** A mesma fachada em cinco estados, lado a lado. O escolhido abre; no celular vira uma faixa que rola. */
export function FacadeAccordion({ items }: { items: Slice[] }) {
  const [on, setOn] = useState(1);
  return (
    <ul className="hub-scroll flex snap-x snap-mandatory gap-3 overflow-x-auto max-lg:[padding-inline:clamp(20px,5vw,96px)] max-lg:[scroll-padding-inline:clamp(20px,5vw,96px)] lg:gap-4">
      {items.map((s, i) => (
        <li
          key={s.label}
          className={cn("relative h-[540px] w-[min(80vw,360px)] shrink-0 snap-start overflow-hidden rounded-[20px] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:h-[620px] lg:w-0 lg:shrink", i === on ? "lg:grow-[3.1]" : "lg:grow")}
          style={{ background: s.bg }}
        >
          {/* a imagem fica centrada e com largura fixa, para não esticar enquanto o cartão abre */}
          <div aria-hidden className="absolute inset-y-0 left-1/2 w-full -translate-x-1/2 lg:w-[max(100%,430px)]">
            {s.visual}
          </div>
          <button type="button" aria-expanded={i === on} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} className="absolute inset-0 rounded-[20px] text-left">
            <span className="absolute top-4 left-4 rounded-full bg-white px-4 py-2 text-[14px] font-semibold whitespace-nowrap text-(--hub-ink)">{s.label}</span>
            <span className={cn("absolute inset-x-4 bottom-4 rounded-[14px] bg-white p-5 text-(--hub-ink) transition-opacity duration-300 lg:w-[min(400px,calc(100%-32px))]", i === on ? "lg:opacity-100 lg:delay-200" : "lg:opacity-0")}>
              <span className="hub-serif block text-[25px] leading-[1.05]">{s.title}</span>
              <span className="mt-2 block text-[15px] leading-[1.4] font-medium">{s.text}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
