"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Program } from "@/lib/hub/programs";

/** Símbolo do programa na cor da marca (SVG do Simple Icons usado como máscara). */
export function AppIcon({ p, className = "size-14" }: { p: Program; className?: string }) {
  const m = `url(${p.icon}) center / contain no-repeat`;
  return <span aria-hidden className={`block shrink-0 ${className}`} style={{ background: p.color, mask: m, WebkitMask: m }} />;
}

/** Esteira de programas que abrem os arquivos do HubScan. Para com o mouse em cima ou no botão. */
export function ProgramMarquee({ programs }: { programs: Program[] }) {
  const [stop, setStop] = useState(false);
  return (
    <div className="relative">
      <div className="hub-marquee-box overflow-hidden" data-stop={stop}>
        <ul className="hub-marquee flex w-max">
          {[0, 1].flatMap((k) =>
            programs.map((p) => (
              <li key={`${k}-${p.id}`} aria-hidden={k === 1} className="pr-3">
                <div className="flex h-[190px] w-[190px] flex-col items-center justify-center gap-6 rounded-[14px] bg-white">
                  <AppIcon p={p} />
                  <span className="text-center text-[15px] leading-tight font-semibold">
                    {p.name}
                    <span className="mt-1 block text-[13px] font-medium text-(--hub-mute)">abre {p.file}</span>
                  </span>
                </div>
              </li>
            )),
          )}
        </ul>
      </div>
      <div className="hub-wrap mt-5 flex justify-end">
        <button type="button" onClick={() => setStop((v) => !v)} aria-label={stop ? "Continuar a esteira" : "Pausar a esteira"} className="grid size-9 place-items-center rounded-full border-[1.5px] border-(--hub-ink)">
          {stop ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
        </button>
      </div>
    </div>
  );
}

/** Faixa de logos da abertura: cinza, correndo para a esquerda; a logo sob o mouse fica laranja. */
export function ProgramStrip({ programs }: { programs: Program[] }) {
  // quatro voltas para não sobrar vazio em tela muito larga
  return (
    <div className="hub-strip pt-9 pb-2 sm:pt-11">
      <p className="px-5 text-center text-[15.5px] font-semibold tracking-[-0.02em] text-(--hub-mute)">Compatível com os programas que você já usa</p>
      <div className="hub-marquee-box mt-6 overflow-hidden">
        <ul className="hub-marquee flex w-max">
          {[0, 1, 2, 3].flatMap((k) =>
            programs.map((p) => {
              const m = `url(${p.icon}) center / contain no-repeat`;
              return (
                <li key={`${k}-${p.id}`} aria-hidden={k > 0} className="hub-strip-item flex shrink-0 items-center gap-3 px-6 py-3 sm:px-8">
                  <span aria-hidden className="block size-8 bg-current" style={{ mask: m, WebkitMask: m }} />
                  <span className="text-[17px] font-semibold tracking-[-0.03em] whitespace-nowrap">{p.name}</span>
                </li>
              );
            }),
          )}
        </ul>
      </div>
    </div>
  );
}
