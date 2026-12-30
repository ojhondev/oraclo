import { Check, Clock, Images, Sparkles, Video, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { IMG, MATRIZ, TORRES, num } from "@/lib/hub/demo";
import { DamageImage } from "./facade";
import { PointCloud } from "./point-cloud";

/* eslint-disable @next/next/no-img-element */
/* Três telas do celular: filmar para o 3D, marcar com IA e girar a nuvem. Decorativas. */

function Shell({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div aria-hidden className={cn("w-[268px] rounded-[44px] bg-[#0b1418] p-[9px] text-left", className)}>
      <div className="relative aspect-[9/19] overflow-hidden rounded-[36px] bg-(--hub-ink)">
        <span className="absolute top-2.5 left-1/2 z-20 h-[21px] w-[78px] -translate-x-1/2 rounded-full bg-[#0b1418]" />
        {children}
      </div>
    </div>
  );
}

export function PhoneFilm({ className }: { className?: string }) {
  return (
    <Shell className={className}>
      <img src={IMG.rosario} alt="" className="absolute inset-0 size-full object-cover object-[45%_50%]" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-11 text-[12px] font-semibold text-white">
        <span className="flex items-center gap-1.5 rounded-full bg-[#0b1418]/75 px-3 py-1.5">
          <span className="hub-rec size-2 rounded-full bg-(--hub-orange)" /> 01:42
        </span>
        <span className="rounded-full bg-[#0b1418]/75 px-3 py-1.5">Vídeo para 3D</span>
      </div>
      {/* moldura de enquadramento */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-6 top-[24%] h-[42%] w-[calc(100%-48px)]" fill="none" stroke="#fff" strokeWidth={3}>
        <path d="M0 14V0H20M80 0h20v14M100 86v14H80M20 100H0V86" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="absolute top-[59%] left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-2 text-[11.5px] font-semibold whitespace-nowrap text-(--hub-ink)">Ande devagar para a direita</span>
      <div className="absolute inset-x-0 bottom-0 bg-[#0b1418]/80 px-5 pt-4 pb-7 text-white">
        <p className="flex justify-between text-[12px] font-semibold">
          <span>Quadros nítidos</span>
          <span className="tabular-nums">128 de 180</span>
        </p>
        <span className="mt-2 block h-1.5 rounded-full bg-white/25">
          <span className="block h-1.5 w-[71%] rounded-full bg-(--hub-orange)" />
        </span>
        <div className="mt-4 flex items-center justify-between">
          <Images className="size-6" />
          <span className="grid size-14 place-items-center rounded-full border-[3px] border-white">
            <span className="size-6 rounded-[7px] bg-(--hub-orange)" />
          </span>
          <Video className="size-6" />
        </div>
      </div>
    </Shell>
  );
}

export function PhoneMap({ className }: { className?: string }) {
  return (
    <Shell className={className}>
      <div className="absolute inset-x-0 top-0 h-[60%]">
        <DamageImage view="torres" damages={[TORRES[1]!, TORRES[0]!]} box={[90, 60, 560, 800]} labels={false} selected={0} />
        <span className="hub-sweep absolute inset-x-0 top-0 h-[60px]" />
      </div>
      <span className="absolute top-11 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap text-(--hub-ink)">
        <Sparkles className="size-3.5 text-(--hub-orange)" /> Contorno da IA
      </span>
      <div className="absolute inset-x-0 bottom-0 h-[46%] rounded-t-[24px] bg-white px-5 pt-3 text-(--hub-ink)">
        <span className="mx-auto block h-1 w-10 rounded-full bg-(--hub-line)" />
        <p className="mt-3 text-[13px] text-(--hub-mute)">{TORRES[1]!.name}</p>
        <p className="hub-serif text-[32px] leading-none">{num(TORRES[1]!.areaM2!)} m²</p>
        <span className="mt-3.5 flex items-center justify-center gap-2 rounded-full bg-(--hub-ink) py-3 text-[13.5px] font-semibold text-white">
          <Check className="size-4" /> Aceitar contorno
        </span>
        <ul className="mt-2 text-[13px] font-semibold">
          {[TORRES[0]!, MATRIZ[8]!].map((d) => (
            <li key={d.name} className="flex items-center gap-2.5 border-t border-(--hub-fog) py-2.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: d.color }} />
              <span className="flex-1">{d.name}</span>
              <span className="font-normal text-(--hub-mute)">{num(d.areaM2!)} m²</span>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}

export function PhoneCloud({ className }: { className?: string }) {
  return (
    <Shell className={className}>
      <PointCloud className="absolute inset-0" zoom={2.1} drag={false} yaw={-0.35} />
      <div className="absolute inset-x-0 top-0 px-5 pt-12 text-white">
        <p className="text-[12px] text-white/70">Igreja matriz</p>
        <p className="hub-serif text-[27px] leading-none">Nuvem de pontos</p>
      </div>
      <div className="absolute inset-x-4 bottom-5 rounded-[20px] bg-white p-4 text-(--hub-ink)">
        <p className="flex items-center justify-between text-[13px] font-semibold">
          Altura da torre <span className="hub-serif text-[22px]">18,42 m</span>
        </p>
        <p className="mt-2.5 rounded-full bg-(--hub-orange) py-2.5 text-center text-[13px] font-semibold text-white">Gerar vista em escala</p>
      </div>
    </Shell>
  );
}

const FILA: [string, string, string][] = [
  ["Torre esquerda", IMG.torres, "Enviada"],
  ["Fachada principal", IMG.rosario, "Na fila"],
  ["Campanário", IMG.campanario, "Na fila"],
  ["Capela lateral", IMG.capela, "Na fila"],
];

export function PhoneQueue({ className }: { className?: string }) {
  return (
    <Shell className={className}>
      <div className="absolute inset-0 bg-white px-5 pt-12 text-(--hub-ink)">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-(--hub-ink) px-3 py-1.5 text-[12px] font-semibold text-white">
          <WifiOff className="size-3.5" /> Sem internet
        </span>
        <p className="hub-serif mt-4 text-[27px] leading-none">Fotos guardadas</p>
        <p className="mt-2 text-[12.5px] text-(--hub-mute)">Sobem quando a conexão voltar.</p>
        <ul className="mt-4 text-[13px] font-semibold">
          {FILA.map(([n, src, st]) => (
            <li key={n} className="flex items-center gap-3 border-t border-(--hub-fog) py-2.5">
              <img src={src} alt="" className="size-12 rounded-[10px] object-cover" />
              <span className="flex-1">
                {n}
                <span className="block text-[12px] font-normal text-(--hub-mute)">{st}</span>
              </span>
              {st === "Enviada" ? <Check className="size-4 text-(--hub-orange)" /> : <Clock className="size-4 text-(--hub-mute)" />}
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
