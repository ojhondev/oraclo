import { ArrowLeft, Check, Eye, EyeOff, Hand, Layers, MousePointer2, MoveDiagonal, PenTool, Ruler, Spline, Square, WandSparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { BY_TYPE, IMG } from "@/lib/hub/demo";
import { FacadeDrawing, type Box } from "./facade";
import { PointCloud } from "./point-cloud";

/* Ilustrações com a cara da plataforma para o que ainda está em beta (nuvem de pontos e desenho técnico): um
   print de projeto inventado mostrava erro e tirava credibilidade (pedido do usuário, 2026-12-31). O desenho
   é traçado sobre a própria foto (facade.tsx), então cada janela está onde a janela existe. Decorativas. */

const CREAM = "border-[#e1dcd8] bg-[#fffefb] text-[#241a20]";
const Solid = ({ children, className }: { children: React.ReactNode; className?: string }) => <span className={cn("inline-flex h-7 items-center rounded-[4px] bg-[#451d3f] px-3 text-[12px] font-semibold whitespace-nowrap text-white sm:h-8 sm:text-[12.5px]", className)}>{children}</span>;

function Frame({ kicker, title, action, children }: { kicker: string; title: string; action: string; children: React.ReactNode }) {
  return (
    <div className="flex size-full flex-col bg-[#fffefb] text-left text-[#241a20]">
      <div className={cn("flex h-[52px] shrink-0 items-center gap-3 border-b px-4 sm:h-[60px] sm:px-5", CREAM)}>
        <ArrowLeft className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[11px] text-[#6f6469]">{kicker}</span>
          <span className="block truncate text-[14px] font-semibold">{title}</span>
        </span>
        <Solid>{action}</Solid>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}

function Tools({ icons, on, className }: { icons: (typeof Ruler)[]; on: number; className?: string }) {
  return (
    <span className={cn("absolute flex flex-col gap-0.5 rounded-[6px] bg-white p-1 shadow-[0_2px_14px_rgb(20_33_39/0.18)]", className)}>
      {icons.map((I, i) => (
        <span key={i} className={cn("grid size-8 place-items-center rounded-[4px] text-[#241a20]", i === on && "bg-[#451d3f] text-white")}>
          <I className="size-4" />
        </span>
      ))}
    </span>
  );
}

const Chip = ({ children, className }: { children: React.ReactNode; className?: string }) => <span className={cn("rounded-[4px] bg-white px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-[#241a20]", className)}>{children}</span>;

/* ─────────────────── nuvem de pontos ─────────────────── */

export function ScreenCloud() {
  return (
    <Frame kicker="Igreja de exemplo › Nuvem de pontos" title="Imóvel completo" action="Gerar vista">
      <div className="absolute inset-0 grid grid-rows-[minmax(0,1fr)] bg-[#10181c] xl:grid-cols-[minmax(0,1fr)_220px]">
        <div className="relative min-w-0 overflow-hidden">
          <PointCloud className="absolute inset-0" zoom={1.75} />
          <Tools icons={[Hand, Ruler, Square, Layers, MoveDiagonal]} on={0} className="top-3 left-3 sm:top-4 sm:left-4" />
          <span className="pointer-events-none absolute bottom-3 left-3 flex gap-2 sm:bottom-4 sm:left-4">
            <Chip>89 mil pontos</Chip>
            <Chip className="bg-(--hub-orange) text-white">Beta</Chip>
          </span>
          <Chip className="pointer-events-none absolute right-4 bottom-4 hidden sm:block">Arraste para girar</Chip>
        </div>
        <div className={cn("hidden overflow-hidden border-l p-4 text-[13px] xl:block", CREAM)}>
          <p className="font-semibold">Camadas</p>
          {["Fachada", "Torres", "Nave e telhado", "Terreno"].map((l) => (
            <p key={l} className="flex items-center gap-2 border-b border-[#e1dcd8] py-2">
              <span className="flex-1">{l}</span>
              <Eye className="size-3.5" />
            </p>
          ))}
          <p className="mt-5 font-semibold">Escala</p>
          <p className="mt-1.5 flex items-start gap-2 text-[#6f6469]">
            <Check className="mt-0.5 size-4 shrink-0 text-[#1f7a53]" /> Pelo marcador impresso
          </p>
          <p className="mt-5 font-semibold">Vista em escala</p>
          <p className="mt-1.5 leading-snug text-[#6f6469]">Três cliques na parede geram a fachada plana.</p>
        </div>
      </div>
    </Frame>
  );
}

export function PanelCloud() {
  return (
    <div className="absolute inset-[5%] overflow-hidden rounded-[12px] bg-[#10181c]">
      <PointCloud className="absolute inset-0" zoom={1.6} />
      <span className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap gap-2">
        <Chip>89 mil pontos</Chip>
        <Chip className="bg-(--hub-orange) text-white">Beta</Chip>
      </span>
    </div>
  );
}

export function PhoneCloud({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("block w-[268px] rounded-[40px] bg-[#0b1418] p-[9px] text-left", className)}>
      <span className="relative block aspect-[390/823] overflow-hidden rounded-[32px] bg-[#10181c]">
        <PointCloud className="absolute inset-0" zoom={2} drag={false} yaw={-0.35} />
        <span className={cn("absolute inset-x-0 top-0 block border-b px-4 pt-4 pb-3", CREAM)}>
          <span className="flex items-center gap-2.5">
            <ArrowLeft className="size-4" />
            <span className="leading-tight">
              <span className="block text-[10.5px] text-[#6f6469]">Nuvem de pontos</span>
              <span className="block text-[13.5px] font-semibold">Imóvel completo</span>
            </span>
          </span>
          <span className="mt-3 grid grid-cols-3 rounded-[4px] bg-[#f8f4f0] text-center text-[11.5px] font-semibold">
            <span className="rounded-[4px] bg-[#451d3f] py-2 text-white">Navegar</span>
            <span className="py-2 text-[#6f6469]">Medir</span>
            <span className="py-2 text-[#6f6469]">Gerar vista</span>
          </span>
        </span>
        <Chip className="absolute bottom-5 left-1/2 -translate-x-1/2">89 mil pontos</Chip>
      </span>
    </span>
  );
}

/* ─────────────────── desenho técnico ─────────────────── */

const CORPO: Box = [-40, 760, 1420, 1225];

/** O desenho por cima da foto que serviu de base; `reveal` faz o traço percorrer a fachada. */
export function TracedFacade({ box = CORPO, className, dims = true, suggest = true }: { box?: Box; className?: string; dims?: boolean; suggest?: boolean }) {
  return (
    <span className={cn("absolute inset-0 block", className)}>
      <svg viewBox={box.join(" ")} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 size-full opacity-35">
        <image href={IMG.matriz} width={1350} height={1950} preserveAspectRatio="none" />
      </svg>
      <span className="hub-trace-in absolute inset-0 block">
        <FacadeDrawing box={box} dims={dims} suggest={suggest} />
      </span>
    </span>
  );
}

const LAYERS: [string, string, boolean][] = [
  ["Contorno", "#142127", true],
  ["Esquadrias", "#2f8ff0", true],
  ["Molduras", "#7d8a90", true],
  ["Ornamentos", "#1f9d6b", true],
  ["Cotas", "#ff4400", true],
  ["Textos", "#142127", false],
];

export function ScreenDrawing() {
  return (
    <Frame kicker="Igreja de exemplo › Desenho técnico" title="Fachada principal" action="Exportar DXF">
      <div className="absolute inset-0 grid grid-rows-[minmax(0,1fr)_34px]">
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_220px]">
          <div className="hub-grid relative min-h-0 min-w-0 overflow-hidden">
            <TracedFacade className="p-3 sm:pl-14" />
            <Tools icons={[MousePointer2, PenTool, Square, Spline, Ruler, WandSparkles]} on={5} className="top-3 left-3 hidden sm:flex" />
            <Chip className="absolute top-3 right-3 bg-(--hub-orange) text-white">IA: 2 janelas iguais</Chip>
          </div>
          <div className={cn("hidden overflow-hidden border-l p-4 text-[13px] xl:block", CREAM)}>
            <p className="font-semibold">Camadas</p>
            <ul className="mt-1.5">
              {LAYERS.map(([l, c, v]) => (
                <li key={l} className={cn("flex items-center gap-2.5 border-b border-[#e1dcd8] py-[5px]", !v && "text-[#6f6469]")}>
                  <span className="size-2.5 rounded-[2px]" style={{ background: c }} />
                  <span className="flex-1">{l}</span>
                  {v ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                </li>
              ))}
            </ul>
            <p className="mt-5 font-semibold">Janela J1</p>
            {[
              ["Largura", "1,28 m"],
              ["Altura", "2,32 m"],
              ["Verga", "Abatida"],
              ["Iguais", "2 na fachada"],
            ].map(([a, b]) => (
              <p key={a} className="flex justify-between gap-2 border-b border-[#e1dcd8] py-[5px]">
                <span className="text-[#6f6469]">{a}</span>
                <span className="font-semibold">{b}</span>
              </p>
            ))}
          </div>
        </div>
        <div className={cn("flex items-center gap-3 border-t px-4 font-mono text-[11px]", CREAM)}>
          <span className="font-semibold">Comando:</span> JANELA <span className="ml-auto hidden sm:inline">Escala 1:50</span>
        </div>
      </div>
    </Frame>
  );
}

/** Cartão do editor de desenho, para blocos de cor e faixas. */
export function DrawingCard({ className }: { className?: string }) {
  return (
    <span className={cn("hub-grid absolute inset-0 block overflow-hidden", className)}>
      <TracedFacade className="p-3 sm:p-5" />
      <Chip className="absolute top-3 right-3 bg-(--hub-orange) text-white sm:top-4 sm:right-4">IA: 2 janelas iguais</Chip>
    </span>
  );
}

export const PanelDraw = () => (
  <span className="absolute inset-x-[6%] top-[7%] bottom-0 block overflow-hidden rounded-t-[12px] shadow-[0_18px_50px_rgb(20_33_39/0.18)]">
    <DrawingCard />
  </span>
);

/** Prancha A3: desenho cotado, danos hachurados, legenda e carimbo. */
export function SheetPage({ className }: { className?: string }) {
  return (
    <div className={cn("@container grid aspect-[420/297] grid-cols-[minmax(0,1fr)_minmax(0,1fr)_24%] gap-[2%] bg-white p-[2.5%] text-left text-(--hub-ink) ring-1 ring-(--hub-line)", className)}>
      <div className="min-h-0 overflow-hidden border border-(--hub-ink)/40 p-[4%]">
        <FacadeDrawing dims weight={1.3} />
      </div>
      <div className="min-h-0 overflow-hidden border border-(--hub-ink)/40 p-[4%]">
        <FacadeDrawing damage weight={1.1} stroke="#5d6a70" />
      </div>
      <div className="flex min-h-0 min-w-0 flex-col overflow-hidden text-[clamp(7px,1.5cqw,13px)]">
        <p className="font-bold">Legenda</p>
        <div className="mt-1.5 grid gap-1">
          {BY_TYPE.map((r) => (
            <span key={r.code} className="flex min-w-0 items-center gap-1.5">
              <span className="size-2 shrink-0" style={{ background: r.color }} />
              <span className="truncate">
                {r.code} {r.name}
              </span>
            </span>
          ))}
        </div>
        <div className="mt-auto border border-(--hub-ink) leading-snug">
          <p className="border-b border-(--hub-ink) p-1.5 font-bold">Seu escritório</p>
          <p className="p-1.5">
            Fachada principal
            <br />
            Mapa de danos · A3
          </p>
        </div>
      </div>
    </div>
  );
}

export const PanelSheet = () => (
  <span className="absolute inset-0 grid place-items-center p-[5%]">
    <SheetPage className="w-full" />
  </span>
);
