"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export type SplitTab = { label: string; text: string; panel: React.ReactNode };

/**
 * Destaque em duas colunas: texto à esquerda, tela à direita num bloco de cor. As pílulas trocam a
 * tela e a frase, e a escolhida ganha a cor do bloco.
 */
export function FeatureSplit({ id, eyebrow, title, color, tabs, flip = false }: { id?: string; eyebrow: string; title: string; color: string; tabs: SplitTab[]; flip?: boolean }) {
  const [on, setOn] = useState(0);
  const uid = useId();
  const tab = tabs[on]!;
  return (
    <div id={id} className={cn("grid scroll-mt-28 grid-cols-[minmax(0,1fr)] items-center gap-9 lg:gap-16 xl:gap-24", flip ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)]" : "lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)]")}>
      <div className={cn(flip && "lg:order-2")}>
        <p className="hub-eyebrow">{eyebrow}</p>
        <h3 className="hub-sans-h mt-5">{title}</h3>
        <p key={on} className="hub-in mt-5 max-w-[46ch] text-[17px] leading-[1.5] font-medium lg:min-h-[78px]">
          {tab.text}
        </p>
        <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label={title}>
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`${uid}-t${i}`}
              aria-selected={i === on}
              aria-controls={`${uid}-p`}
              tabIndex={i === on ? 0 : -1}
              onClick={() => setOn(i)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!d) return;
                const n = (i + d + tabs.length) % tabs.length;
                setOn(n);
                document.getElementById(`${uid}-t${n}`)?.focus();
              }}
              className="hub-chip"
              style={i === on ? { background: color } : undefined}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div id={`${uid}-p`} role="tabpanel" aria-labelledby={`${uid}-t${on}`} className="relative aspect-[1/1] overflow-hidden rounded-[20px] sm:aspect-[5/4]" style={{ background: color }}>
        <div key={on} aria-hidden className="hub-in absolute inset-0">
          {tab.panel}
        </div>
      </div>
    </div>
  );
}
