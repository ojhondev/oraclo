"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/** Faixa que rola de lado até a borda da tela, com botões para quem não arrasta. */
export function Carousel({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * 420, behavior: "smooth" });
  return (
    <div className="mt-14">
      <ul
        ref={ref}
        tabIndex={0}
        aria-label={label}
        className="hub-scroll flex snap-x snap-proximity gap-6 overflow-x-auto [padding-inline:max(clamp(20px,5vw,96px),calc((100%-1560px)/2))] [scroll-padding-inline:max(clamp(20px,5vw,96px),calc((100%-1560px)/2))]"
      >
        {children}
      </ul>
      <div className="hub-wrap mt-8 flex justify-end gap-3">
        {[-1, 1].map((d) => (
          <button key={d} type="button" onClick={() => go(d)} aria-label={d < 0 ? "Voltar" : "Avançar"} className="grid size-12 place-items-center rounded-full border-[1.5px] border-(--hub-ink) hover:bg-(--hub-ink) hover:text-white">
            {d < 0 ? <ArrowLeft className="size-5" /> : <ArrowRight className="size-5" />}
          </button>
        ))}
      </div>
    </div>
  );
}
