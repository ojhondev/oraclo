"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type AiItem = { title: string; text: string; color: string; ai?: boolean; visual: React.ReactNode };

/** Quatro cartões; o escolhido troca a tela. No celular a tela vem antes e só o cartão aberto mostra o texto. */
export function AiCards({ items, href, link, eyebrow, title, text, start = 0 }: { items: AiItem[]; href: string; link: string; eyebrow: string; title: string; text: string; start?: number }) {
  const [on, setOn] = useState(start);
  const it = items[on]!;
  return (
    <div className="grid gap-x-16 gap-y-9 lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[auto_1fr]">
      <div>
        <p className="hub-eyebrow">{eyebrow}</p>
        <h2 className="hub-sans-h mt-5 max-w-[17ch]">{title}</h2>
        <p className="mt-5 max-w-[48ch] text-[17px] leading-[1.5] font-medium text-white/90">{text}</p>
      </div>
      <div aria-hidden className="relative aspect-square overflow-hidden rounded-[20px] transition-colors duration-500 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-[1/1.06] lg:self-center" style={{ background: it.color }}>
        <div key={on} className="hub-in absolute inset-0">
          {it.visual}
        </div>
      </div>
      <div>
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {items.map((x, i) => (
            <li key={x.title}>
              <button
                type="button"
                aria-pressed={i === on}
                onClick={() => setOn(i)}
                onMouseEnter={() => setOn(i)}
                className={cn("flex h-full w-full flex-col items-start justify-start rounded-[10px] border px-5 py-4 text-left transition-colors sm:p-6", i === on ? "border-white/60 bg-white/10" : "border-white/25 hover:border-white/50")}
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="hub-serif hub-h3 block">{x.title}</span>
                  {x.ai && (
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[12.5px] font-bold text-(--hub-ink)">
                      <Sparkles aria-hidden className="size-3.5" /> IA
                    </span>
                  )}
                </span>
                <span className={cn("mt-2.5 block text-[15px] leading-[1.45] font-medium text-white/85", i !== on && "max-sm:sr-only")}>{x.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={href} className="hub-btn hub-btn-line mt-9">
          {link}
        </Link>
      </div>
    </div>
  );
}
