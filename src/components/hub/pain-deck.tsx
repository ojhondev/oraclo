"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Baralho do celular: os cartões ficam empilhados e o da frente vai sozinho para o fim a cada poucos
 * segundos. Dá para arrastar de lado, usar as setas ou pausar. Com movimento reduzido, troca sem deslizar.
 */
export function PainDeck({ cards }: { cards: React.ReactNode[] }) {
  const [at, setAt] = useState(0);
  const [stop, setStop] = useState(false);
  const x0 = useRef<number | null>(null);
  const n = cards.length;
  const go = (d: number) => setAt((v) => (v + d + n) % n);

  useEffect(() => {
    if (stop) return;
    const id = setInterval(() => !document.hidden && setAt((v) => (v + 1) % n), 5000);
    return () => clearInterval(id);
  }, [stop, n]);

  return (
    <div>
      <ul
        className="relative h-[372px] touch-pan-y"
        onPointerDown={(e) => (x0.current = e.clientX)}
        onPointerUp={(e) => {
          const d = x0.current == null ? 0 : e.clientX - x0.current;
          x0.current = null;
          if (Math.abs(d) < 36) return;
          setStop(true);
          go(d < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (x0.current = null)}
      >
        {cards.map((c, i) => {
          const k = (i - at + n) % n; // 0 = frente
          const gone = k === n - 1;
          return (
            <li
              key={i}
              aria-hidden={k !== 0}
              className={cn("absolute inset-x-0 top-0 h-[330px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", gone && "pointer-events-none")}
              style={{ zIndex: gone ? n + 1 : n - k, opacity: gone || k > 3 ? 0 : 1, transform: gone ? "translate(-112%, 6px) rotate(-7deg)" : `translateY(${Math.min(k, 3) * 14}px) scale(${1 - Math.min(k, 3) * 0.045})` }}
            >
              {c}
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[15px] font-semibold tabular-nums">
          {at + 1} de {n}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setStop((v) => !v)} aria-label={stop ? "Continuar a troca de cartões" : "Pausar a troca de cartões"} className="grid size-11 place-items-center rounded-full border-[1.5px] border-current">
            {stop ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
          </button>
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d < 0 ? "Cartão anterior" : "Próximo cartão"}
              onClick={() => {
                setStop(true);
                go(d);
              }}
              className="grid size-11 place-items-center rounded-full border-[1.5px] border-current"
            >
              {d < 0 ? <ArrowLeft className="size-5" /> : <ArrowRight className="size-5" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
