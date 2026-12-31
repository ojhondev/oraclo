"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const DUR = 7000;

/** Abas da primeira dobra: a barra enche e passa para a próxima tela. Para ao passar o mouse, no foco, ao escolher uma aba ou no botão de pausa. */
export function HeroTabs({ tabs, light = false }: { tabs: { label: string; screen: React.ReactNode }[]; light?: boolean }) {
  const [on, setOn] = useState(0);
  const [hold, setHold] = useState(false);
  const [stopped, setStopped] = useState(false);
  const left = useRef(DUR);
  const paused = hold || stopped;

  useEffect(() => {
    if (paused) return;
    const t0 = performance.now();
    const id = setTimeout(() => {
      left.current = DUR;
      setOn((v) => (v + 1) % tabs.length);
    }, left.current);
    return () => {
      clearTimeout(id);
      const spent = performance.now() - t0;
      left.current = spent >= left.current ? DUR : left.current - spent;
    };
  }, [on, paused, tabs.length]);

  // no celular a lista rola: a aba da vez fica sempre à vista
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const el = box?.children[on] as HTMLElement | undefined;
    if (box && el && box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - box.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [on]);

  const pick = (i: number) => {
    left.current = DUR;
    setOn(i);
    setStopped(true);
  };

  return (
    <div data-paused={paused} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="flex items-end gap-3">
        <div ref={list} className="hub-scroll -mx-5 flex min-w-0 flex-1 gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Telas do HubScan">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`hero-t${i}`}
              aria-selected={i === on}
              aria-controls="hero-p"
              onClick={() => pick(i)}
              className="min-w-[132px] flex-1 pt-3 text-center text-[15.5px] whitespace-nowrap sm:min-w-0 sm:max-lg:text-[14px] font-semibold tracking-[-0.02em]"
            >
              {t.label}
              <span className={cn("mt-3 block h-[3px] overflow-hidden rounded-full", light ? "bg-(--hub-ink)/20" : "bg-white/30")}>
                {i === on && <span key={`${on}-${stopped}`} className={cn("block h-full", light ? "bg-(--hub-ink)" : "bg-white", !stopped && "hub-fill")} style={{ "--hub-dur": `${DUR}ms` } as React.CSSProperties} />}
              </span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setStopped((v) => !v)} aria-label={stopped ? "Continuar a troca de telas" : "Pausar a troca de telas"} className="hidden size-9 shrink-0 place-items-center rounded-full border-[1.5px] border-current sm:grid">
          {stopped ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
        </button>
      </div>
      <div id="hero-p" role="tabpanel" aria-labelledby={`hero-t${on}`} className="relative mt-7 h-[470px] sm:aspect-[1600/754] sm:h-auto">
        <div key={on} aria-hidden className={cn("hub-in absolute inset-0", light && "overflow-hidden rounded-[20px] ring-1 ring-(--hub-line)")}>
          {tabs[on]!.screen}
        </div>
      </div>
    </div>
  );
}
