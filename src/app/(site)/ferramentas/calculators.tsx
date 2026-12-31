"use client";

import { useState } from "react";
import { SEVERITY_G, TREND_LABELS, URGENCY_LABELS, gut, priority } from "@/lib/pricing";

const SEV = Object.keys(SEVERITY_G) as (keyof typeof SEVERITY_G)[];
const SEV_LABEL = { baixa: "Baixa", media: "Média", alta: "Alta", critica: "Crítica" };
const BANDS = ["Imediata", "Curto prazo", "Médio prazo", "Monitorar"];

function Range({ label, value, min = 0, max, step = 1, onChange, text }: { label: string; value: number; min?: number; max: number; step?: number; onChange: (v: number) => void; text: string }) {
  return (
    <label className="block border-t border-(--hub-line) py-5">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-[16.5px] font-semibold">{label}</span>
        <span className="text-right text-[16.5px] shrink-0 whitespace-nowrap tabular-nums">{text}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="mt-4 block w-full cursor-pointer accent-(--hub-orange)" />
    </label>
  );
}

/** Mesma conta da plataforma (src/lib/pricing.ts). */
export function GutCalculator() {
  const [g, setG] = useState(2);
  const [u, setU] = useState(4);
  const [t, setT] = useState(4);
  const score = gut({ severity: SEV[g]!, urgency: u, trend: t });
  const level = priority(score).level;
  return (
    <div className="grid overflow-hidden rounded-[20px] border border-(--hub-line) bg-white lg:grid-cols-[1.4fr_1fr]">
      <div className="p-7 sm:p-10">
        <Range label="Gravidade" value={g} max={3} onChange={setG} text={SEV_LABEL[SEV[g]!]} />
        <Range label="Urgência" value={u} min={1} max={5} onChange={setU} text={URGENCY_LABELS[u]!} />
        <Range label="Tendência" value={t} min={1} max={5} onChange={setT} text={TREND_LABELS[t]!} />
      </div>
      <div aria-live="polite" className="hub-on-orange flex flex-col justify-between p-8 sm:p-10">
        <p className="text-[18px] font-bold">Nota de prioridade</p>
        <div>
          <p className="hub-serif text-[clamp(90px,10vw,150px)] leading-none tabular-nums">{score}</p>
          <p className="mt-5 text-[24px] leading-tight font-bold tracking-[-0.03em]">{BANDS[level - 1]}</p>
        </div>
        <p className="mt-6 text-[16px] font-semibold">De 2 a 125. A partir de 64, trate já.</p>
      </div>
    </div>
  );
}

const h = (v: number) => `${v.toLocaleString("pt-BR")} h`;

/** Só soma o que a pessoa informa. Não promete economia. */
export function HoursCalculator() {
  const [n, setN] = useState(3);
  const [draw, setDraw] = useState(10);
  const [sum, setSum] = useState(4);
  const [text, setText] = useState(5);
  const year = n * 12 * (draw + sum + text);
  return (
    <div className="grid overflow-hidden rounded-[20px] border border-(--hub-line) bg-white lg:grid-cols-[1.4fr_1fr]">
      <div className="p-7 sm:p-10">
        <Range label="Laudos por mês" value={n} min={1} max={20} onChange={setN} text={String(n)} />
        <Range label="Contornar danos no CAD, por laudo" value={draw} max={40} onChange={setDraw} text={h(draw)} />
        <Range label="Somar áreas e montar a planilha, por laudo" value={sum} max={24} onChange={setSum} text={h(sum)} />
        <Range label="Montar laudo e prancha, por laudo" value={text} max={24} onChange={setText} text={h(text)} />
      </div>
      <div aria-live="polite" className="flex flex-col justify-between bg-(--hub-green) p-8 sm:p-10">
        <p className="text-[17px] font-semibold">Horas por ano nessas três tarefas</p>
        <div className="mt-7">
          <p className="hub-serif text-[clamp(76px,8vw,128px)] leading-none tabular-nums">{year.toLocaleString("pt-BR")}</p>
          <p className="mt-5 text-[21px] leading-tight font-semibold tracking-[-0.03em]">{Math.round(year / 8).toLocaleString("pt-BR")} dias de trabalho de 8 horas</p>
        </div>
        <p className="mt-6 text-[14.5px] leading-snug font-medium">Conta feita só com os números que você informou.</p>
      </div>
    </div>
  );
}
