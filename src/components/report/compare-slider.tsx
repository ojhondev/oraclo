"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { toMatrix3d, type DiffStatus } from "@/lib/compare";
import { fmtDate } from "@/lib/format";
import type { ReportCompare } from "@/lib/report";
import { cn } from "@/lib/utils";

const STATUS: { id: DiffStatus; label: string; one: string; hint: string; color: string }[] = [
  { id: "novo", label: "novos", one: "novo", hint: "Não apareciam na vistoria anterior.", color: "#ef4444" },
  { id: "cresceu", label: "cresceram", one: "cresceu", hint: "Mais de 20% maiores, ou mais graves.", color: "#f97316" },
  { id: "diminuiu", label: "diminuíram", one: "diminuiu", hint: "Mais de 20% menores.", color: "#3b82f6" },
  { id: "sumiu", label: "não aparecem mais", one: "não aparece mais", hint: "Tratados, ou escondidos por sombra ou ângulo.", color: "#16a34a" },
  { id: "estavel", label: "sem mudança", one: "sem mudança", hint: "Tamanho parecido nas duas vistorias.", color: "#a3a3a3" },
];
const colorOf = (s: DiffStatus) => STATUS.find((x) => x.id === s)!.color;

/** Antes e depois da mesma fachada, com cortina. Depois é levado para o referencial da foto de antes. */
export function CompareSlider({ data }: { data: ReportCompare }) {
  const { before, after, matrix, changes, counts } = data;
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [cut, setCut] = useState(50);
  const [only, setOnly] = useState<DiffStatus | null>(null);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e!.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  const s = w / before.width;
  const unit = s ? 1 / s : 1;
  // "sumiu" pertence à foto de antes; o resto, à de depois
  const layer = (side: "antes" | "depois") => (
    <svg viewBox={`0 0 ${before.width} ${before.height}`} className="absolute inset-0 size-full" aria-hidden>
      {changes
        .filter((c) => (c.status === "sumiu") === (side === "antes") && (only ? c.status === only : c.status !== "estavel"))
        .map((c) => {
          const pts = c.points.map((p) => p.join(",")).join(" ");
          const color = colorOf(c.status);
          if (c.geometry === "ponto") return <circle key={c.id} cx={c.points[0]![0]} cy={c.points[0]![1]} r={8 * unit} fill={color} stroke="#fff" strokeWidth={2 * unit} />;
          const Tag = c.geometry === "area" ? "polygon" : "polyline";
          return (
            <g key={c.id}>
              <Tag points={pts} fill="none" stroke="#fff" strokeWidth={5 * unit} strokeLinejoin="round" />
              <Tag points={pts} fill={c.geometry === "area" ? color : "none"} fillOpacity={0.28} stroke={color} strokeWidth={2.6 * unit} strokeLinejoin="round" />
            </g>
          );
        })}
    </svg>
  );
  const frame = "absolute top-0 left-0 origin-top-left";
  const tag = "pointer-events-none absolute top-3 rounded-md bg-black/75 px-2.5 py-1 text-[13px] font-semibold text-white";
  const tall = before.height / before.width;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <div className="grid place-items-center overflow-hidden rounded-2xl bg-canvas">
        <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${before.width} / ${before.height}`, maxWidth: `calc(78svh / ${tall})` }}>
          <div className={frame} style={{ width: before.width, height: before.height, transform: `scale(${s})` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={before.url} alt={`Antes, ${fmtDate(before.date)}`} draggable={false} className="size-full max-w-none" />
            {layer("antes")}
          </div>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${cut}%)` }}>
            <div className={cn(frame, "overflow-hidden bg-canvas")} style={{ width: before.width, height: before.height, transform: `scale(${s})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={after.url} alt={`Depois, ${fmtDate(after.date)}`} draggable={false} className="absolute top-0 left-0 max-w-none" style={{ width: after.width, height: after.height, transform: toMatrix3d(matrix), transformOrigin: "0 0" }} />
              {layer("depois")}
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={cut}
            onChange={(e) => setCut(+e.target.value)}
            aria-label="Comparar antes e depois"
            className="peer absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white peer-focus-visible:w-1" style={{ left: `${cut}%` }}>
            <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white text-black shadow-(--shadow-float)">
              <ChevronsLeftRight className="size-5" />
            </span>
          </div>
          {cut > 18 && <span className={cn(tag, "left-3")}>Antes · {fmtDate(before.date)}</span>}
          {cut < 82 && <span className={cn(tag, "right-3")}>Depois · {fmtDate(after.date)}</span>}
        </div>
      </div>
      <ul className="grid content-start border-t">
        {STATUS.filter((x) => counts[x.id] > 0).map((x) => (
          <li key={x.id} className="border-b">
            <button type="button" aria-pressed={only === x.id} onClick={() => setOnly(only === x.id ? null : x.id)} className={cn("flex w-full items-start gap-4 px-3 py-4 text-left hover:bg-muted", only === x.id && "bg-primary-soft")}>
              <span className="mt-1.5 size-3 shrink-0 rounded-sm" style={{ background: x.color }} />
              <span className="min-w-0 flex-1">
                <span className="text-[16px] font-semibold">
                  {counts[x.id]} {counts[x.id] === 1 ? x.one : x.label}
                </span>
                <span className="block text-[14px] text-muted-foreground">{x.hint}</span>
              </span>
            </button>
          </li>
        ))}
        <li className="px-3 pt-4 text-[14px] text-muted-foreground">Arraste a barra sobre a foto. Toque em um item para destacar só aquele grupo.</li>
      </ul>
    </div>
  );
}
