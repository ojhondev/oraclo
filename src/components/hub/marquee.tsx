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
