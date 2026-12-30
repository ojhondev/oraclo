import { Box as Cube, Check, ChevronRight, Eye, EyeOff, FileText, Film, Frame, Hand, Image as ImageIcon, Layers, LayoutGrid, Map as MapIcon, Minus, MousePointer2, MoveDiagonal, PenTool, Plus, Ruler, Settings2, Sparkles, Spline, Square, Undo2, WandSparkles, X, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALL, BY_TYPE, IMG, MATRIZ, PREDIO, TORRES, TOTAL_AREA, TOTAL_CENTS, band, brl, num } from "@/lib/hub/demo";
import { HubMark } from "./brand";
import { DamageImage, FacadeDrawing, damagesOf, type View } from "./facade";
import { PointCloud } from "./point-cloud";

/* eslint-disable @next/next/no-img-element */
/* Telas do produto em HTML e SVG, com o projeto de EXEMPLO (src/lib/hub/demo.ts). São ilustrações: ficam
   fora da leitura de tela (aria-hidden em quem as usa) e não têm nada clicável. */

export { DamageImage, FacadeDrawing };

const Dot = ({ color, className }: { color: string; className?: string }) => <span className={cn("size-3 shrink-0 rounded-[4px]", className)} style={{ background: color }} />;

/** Cursor com a etiqueta de quem está usando. */
export function Cursor({ label, className }: { label?: string; className?: string }) {
  return (
    <span className={cn("absolute flex items-start", className)}>
      <svg viewBox="0 0 24 24" className="size-6 drop-shadow">
        <path d="M4 2l16 9-7 2-3 7z" fill="#142127" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
      {label && <span className="mt-4 -ml-1 rounded-full bg-(--hub-ink) px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap text-white">{label}</span>}
    </span>
  );
}

/** Régua de ferramentas flutuante. `on` é o índice da ferramenta em uso. */
function Tools({ icons, on, dark, className }: { icons: (typeof Ruler)[]; on: number; dark?: boolean; className?: string }) {
  return (
    <span className={cn("absolute flex flex-col gap-1 rounded-[14px] p-1.5", dark ? "bg-white/10 text-white backdrop-blur" : "bg-white text-(--hub-ink) shadow-[0_2px_14px_rgb(20_33_39/0.16)]", className)}>
      {icons.map((I, i) => (
        <span key={i} className={cn("grid size-9 place-items-center rounded-[10px]", i === on && "bg-(--hub-orange) text-white")}>
          <I className="size-[17px]" />
        </span>
      ))}
    </span>
  );
}

const Badge = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap text-(--hub-ink)", className)}>{children}</span>
);

/** Miniatura recortada em volta de um dano. */
function Crop({ view, i, className }: { view: View; i: number; className?: string }) {
  const d = damagesOf(view)[i]!;
  const xs = d.points.map((p) => p[0]);
  const ys = d.points.map((p) => p[1]);
  const s = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 130) * 1.25;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return (
    <span className={cn("block shrink-0 overflow-hidden rounded-[9px]", className)}>
      <DamageImage view={view} damages={[d]} box={[cx - s / 2, cy - s / 2, s, s]} mode="sugestao" labels={false} />
    </span>
  );
}

/* ─────────────────── moldura do programa ─────────────────── */

const SIDE: [typeof Ruler, string][] = [
  [LayoutGrid, "Projeto"],
  [ImageIcon, "Vistas"],
  [Cube, "3D"],
  [MapIcon, "Danos"],
  [PenTool, "Desenho"],
  [FileText, "Laudo"],
];

function AppFrame({ active, title, action, children }: { active: number; title: string; action: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full overflow-hidden rounded-t-[18px] bg-white text-left text-(--hub-ink) sm:rounded-[22px]">
      <div className="hidden w-[76px] shrink-0 flex-col items-center gap-1 bg-(--hub-ink) py-5 text-white sm:flex">
        <HubMark onDark className="mb-4 h-5" />
        {SIDE.map(([I, l], i) => (
          <span key={l} className={cn("flex w-[62px] flex-col items-center gap-1 rounded-[11px] py-2 text-[10.5px] font-medium", i === active ? "bg-(--hub-orange)" : "text-white/60")}>
            <I className="size-[18px]" />
            {l}
          </span>
        ))}
        <Settings2 className="mt-auto size-[18px] text-white/50" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-(--hub-fog) px-4 sm:px-6">
          <span className="hidden text-[13px] whitespace-nowrap text-(--hub-mute) md:block">Projetos</span>
          <ChevronRight className="hidden size-3.5 text-(--hub-mute) md:block" />
          <span className="hidden text-[13px] whitespace-nowrap text-(--hub-mute) md:block">Igreja matriz</span>
          <ChevronRight className="hidden size-3.5 text-(--hub-mute) md:block" />
          <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{title}</span>
          <span className="hidden -space-x-2 lg:flex">
            {[IMG.arquiteta, IMG.engenheiro, IMG.consultora].map((s, i) => (
              <img key={s} src={s} alt="" className="size-8 rounded-full border-2 border-white object-cover" style={{ objectPosition: ["70% 12%", "50% 12%", "50% 20%"][i] }} />
            ))}
          </span>
          <span className="shrink-0 rounded-full bg-(--hub-ink) px-4 py-2 text-[13px] font-semibold text-white">{action}</span>
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

/* ─────────────────── telas largas ─────────────────── */

function Suggestion({ view, i, open }: { view: View; i: number; open?: boolean }) {
  const d = damagesOf(view)[i]!;
  return (
    <div className={cn("rounded-[13px] border p-3", open ? "border-(--hub-orange)" : "border-(--hub-line)")}>
      <div className="flex items-center gap-3">
        <Crop view={view} i={i} className="size-[52px]" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 truncate text-[13.5px] font-semibold">
            <Dot color={d.color} className="size-2.5" /> {d.name}
          </span>
          <span className="mt-0.5 block text-[12px] text-(--hub-mute)">{d.areaM2 ? `${num(d.areaM2)} m²` : "1 ponto"}</span>
          <span className="mt-1.5 flex items-center gap-2">
            <span className="h-1.5 flex-1 rounded-full bg-(--hub-mist)">
              <span className="block h-1.5 rounded-full" style={{ width: `${d.conf}%`, background: d.color }} />
            </span>
            <span className="text-[11px] font-semibold tabular-nums">{d.conf}%</span>
          </span>
        </span>
      </div>
      {open && (
        <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[12.5px] font-semibold">
          <span className="flex items-center justify-center gap-1.5 rounded-full bg-(--hub-ink) py-2 text-white">
            <Check className="size-3.5" /> Aceitar
          </span>
          <span className="flex items-center justify-center gap-1.5 rounded-full border border-(--hub-line) py-2">
            <X className="size-3.5" /> Rejeitar
          </span>
        </div>
      )}
    </div>
  );
}

/** 1. A IA lendo a fachada. */
export function ScreenAI() {
  return (
    <AppFrame active={3} title="Mapa de danos" action="Gerar laudo">
      <div className="grid h-full md:grid-cols-[minmax(0,1fr)_290px]">
        <div className="relative min-h-0 overflow-hidden bg-(--hub-ink)">
          <DamageImage view="torres" mode="sugestao" box={[60, 20, 1500, 1120]} dim />
          <span className="hub-sweep absolute inset-x-0 top-0 h-[90px]" />
          <Tools icons={[MousePointer2, WandSparkles, Square, Spline, Ruler, Hand, Undo2]} on={1} className="top-4 left-4 hidden sm:flex" />
          <span className="absolute top-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-(--hub-ink) px-4 py-2.5 text-[13px] font-semibold whitespace-nowrap text-white">
            <Sparkles className="size-4 text-(--hub-orange)" /> A IA encontrou {TORRES.length} danos
          </span>
          <Cursor label="Contornar" className="top-[66%] left-[24%] hidden sm:flex" />
          <span className="absolute right-4 bottom-4 flex gap-2">
            <Badge>
              <Minus className="size-3.5" /> 100% <Plus className="size-3.5" />
            </Badge>
            <Badge className="hidden sm:inline-flex">10 mm por pixel</Badge>
          </span>
        </div>
        <div className="hidden min-h-0 flex-col overflow-hidden bg-white p-4 md:flex">
          <div className="grid grid-cols-2 rounded-full bg-(--hub-mist) p-1 text-center text-[12.5px] font-semibold">
            <span className="rounded-full bg-white py-1.5">Sugestões · {TORRES.length}</span>
            <span className="py-1.5 text-(--hub-mute)">Aceitos · {MATRIZ.length}</span>
          </div>
          <div className="mt-4 grid gap-2.5">
            <Suggestion view="torres" i={1} open />
            <Suggestion view="torres" i={0} />
            <Suggestion view="torres" i={4} />
            <Suggestion view="torres" i={2} />
          </div>
        </div>
      </div>
    </AppFrame>
  );
}

/** 2. Nuvem de pontos. */
export function Screen3D() {
  return (
    <AppFrame active={2} title="Nuvem de pontos" action="Gerar vista">
      <div className="relative h-full overflow-hidden bg-[#0d171c] text-white">
        <PointCloud className="absolute inset-0" zoom={1.7} />
        <Tools dark icons={[Hand, Ruler, Frame, Layers, MoveDiagonal]} on={0} className="top-4 left-4" />
        <span className="pointer-events-none absolute top-4 left-1/2 flex -translate-x-1/2 rounded-full bg-white/10 p-1 text-[12.5px] font-semibold whitespace-nowrap backdrop-blur">
          <span className="rounded-full bg-white px-4 py-1.5 text-(--hub-ink)">Nuvem</span>
          <span className="px-4 py-1.5">Modelo</span>
          <span className="hidden px-4 py-1.5 sm:block">Ortofoto</span>
        </span>
        <div className="pointer-events-none absolute top-4 right-4 hidden w-[226px] rounded-[16px] bg-white/10 p-4 text-[13px] backdrop-blur md:block">
          <p className="font-semibold">Medida</p>
          <p className="hub-serif mt-1 text-[34px] leading-none">18,42 m</p>
          <p className="mt-1.5 text-white/70">Do piso ao topo da torre</p>
          <p className="mt-4 border-t border-white/15 pt-3 font-semibold">Escala</p>
          <p className="mt-1 flex items-center gap-2 text-white/80">
            <Check className="size-4 text-(--hub-green)" /> Pelo marcador impresso
          </p>
          <p className="mt-4 border-t border-white/15 pt-3 font-semibold">Vista em escala</p>
          <p className="mt-1 text-white/80">Três cliques na parede geram a fachada plana.</p>
        </div>
        <span className="pointer-events-none absolute bottom-4 left-4 flex gap-2">
          <Badge>89 mil pontos</Badge>
          <Badge className="bg-(--hub-orange) text-white">Beta</Badge>
        </span>
        <Badge className="pointer-events-none absolute right-4 bottom-4 hidden sm:inline-flex">
          <Hand className="size-3.5" /> Arraste para girar
        </Badge>
      </div>
    </AppFrame>
  );
}

const LAYERS: [string, string, boolean][] = [
  ["Paredes", "#142127", true],
  ["Esquadrias", "#2f8ff0", true],
  ["Ornamentos", "#8b6f47", true],
  ["Cotas", "#ff4400", true],
  ["Danos", "#1f9d6b", true],
  ["Foto", "#b9c3c7", false],
];

/** 3. Editor de desenho técnico. */
export function ScreenDraw() {
  return (
    <AppFrame active={4} title="Fachada principal · desenho" action="Exportar DXF">
      <div className="grid h-full grid-rows-[minmax(0,1fr)_38px]">
        <div className="grid min-h-0 md:grid-cols-[176px_minmax(0,1fr)_214px]">
          <div className="hidden border-r border-(--hub-fog) p-4 text-[13px] md:block">
            <p className="font-semibold">Camadas</p>
            <ul className="mt-3 grid gap-1">
              {LAYERS.map(([l, c, v]) => (
                <li key={l} className={cn("flex items-center gap-2.5 rounded-[9px] px-2 py-2", l === "Esquadrias" && "bg-(--hub-mist) font-semibold", !v && "text-(--hub-mute)")}>
                  <Dot color={c} className="size-2.5" />
                  <span className="flex-1">{l}</span>
                  {v ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                </li>
              ))}
            </ul>
          </div>
          <div className="hub-grid relative min-h-0 overflow-hidden">
            <FacadeDrawing box={[-40, 760, 1420, 1225]} dims damage suggest className="absolute inset-0 p-3" />
            <Tools icons={[MousePointer2, PenTool, Square, Spline, Ruler, WandSparkles]} on={5} className="top-3 left-3 hidden sm:flex" />
            <span className="absolute top-3 right-3 rounded-full bg-(--hub-orange) px-3.5 py-2 text-[12.5px] font-semibold text-white">IA: 2 janelas iguais</span>
          </div>
          <div className="hidden border-l border-(--hub-fog) p-4 text-[13px] md:block">
            <p className="font-semibold">Janela J1</p>
            <svg viewBox="1390 1190 180 300" className="mt-3 h-[150px] w-full rounded-[11px] bg-(--hub-mist) p-3" fill="none" stroke="#142127" strokeWidth={3}>
              <path d="M1402 1212c30-26 128-26 156 0v20h-14c-30-20-98-20-128 0h-14zM1416 1232v232h128v-232M1430 1450v-192c26-14 74-14 100 0v192zM1480 1248v202M1408 1464h144v12h-144z" />
            </svg>
            {[
              ["Largura", "1,28 m"],
              ["Altura", "2,32 m"],
              ["Verga", "Abatida"],
              ["Iguais", "2 na fachada"],
            ].map(([a, b]) => (
              <p key={a} className="flex justify-between border-b border-(--hub-fog) py-2.5">
                <span className="text-(--hub-mute)">{a}</span>
                <span className="font-semibold">{b}</span>
              </p>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-(--hub-fog) px-4 font-mono text-[11.5px] text-(--hub-mute)">
          <span className="font-semibold text-(--hub-ink)">Comando:</span> JANELA <span className="hidden sm:inline">· largura 1,28 · altura 2,32</span>
          <span className="ml-auto hidden sm:inline">Escala 1:50</span>
        </div>
      </div>
    </AppFrame>
  );
}

/** Barras do orçamento por tipo de dano. */
export function BudgetBars({ limit = 6 }: { limit?: number }) {
  const max = BY_TYPE[0]!.cents;
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-3.5">
      {BY_TYPE.slice(0, limit).map((r) => (
        <li key={r.code}>
          <div className="flex items-baseline justify-between gap-3 text-[13.5px]">
            <span className="flex min-w-0 items-center gap-2 font-semibold">
              <Dot color={r.color} className="size-2.5 shrink-0" /> <span className="truncate">{r.name}</span>
              <span className="hidden shrink-0 font-normal sm:inline text-(--hub-mute)">{r.area ? `${num(r.area)} m²` : `${r.count} un.`}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums">{brl(r.cents)}</span>
          </div>
          <div className="mt-2 h-2.5 rounded-full bg-(--hub-mist)">
            <div className="h-2.5 rounded-full" style={{ width: `${Math.max(3, (r.cents / max) * 100)}%`, background: r.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const PRAZO: [string, string][] = [
  ["Imediata", "#ff4400"],
  ["Curto prazo", "#f2b81d"],
  ["Médio prazo", "#5aa9e6"],
];
const bands = PRAZO.map(([b, c]) => {
  const l = ALL.filter((d) => band(d.gut) === b);
  return { b, c, n: l.length, cents: l.reduce((s, d) => s + d.costCents, 0) };
});

const SLICES = BY_TYPE.map((r, i) => ({ ...r, f: r.cents / TOTAL_CENTS, from: BY_TYPE.slice(0, i).reduce((s, x) => s + x.cents, 0) / TOTAL_CENTS }));

function Donut({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className}>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#eef2f3" strokeWidth="18" />
      {SLICES.map((r) => (
        <circle key={r.code} cx="60" cy="60" r="46" fill="none" stroke={r.color} strokeWidth="18" pathLength={100} strokeDasharray={`${Math.max(0.4, r.f * 100 - 0.8)} 100`} strokeDashoffset={-r.from * 100} transform="rotate(-90 60 60)" />
      ))}
      <text x="60" y="58" textAnchor="middle" fontSize="20" fontWeight="700" fill="#142127">
        {ALL.length}
      </text>
      <text x="60" y="72" textAnchor="middle" fontSize="9.5" fill="#56636a">
        danos
      </text>
    </svg>
  );
}

/** 4. Orçamento ligado ao mapa. */
/** O programa para Windows: mesma ordem de telas do HubScan Campo (medidas, vista, danos). */
export function ScreenCampo() {
  const lib = PREDIO.filter((d, i) => PREDIO.findIndex((x) => x.code === d.code) === i);
  return (
    <div className="flex h-full flex-col bg-white text-left text-(--hub-ink)">
      <div className="flex items-center justify-between gap-3 border-b border-(--hub-line) px-4 py-2.5 sm:px-5">
        <p className="min-w-0 truncate text-[13.5px] font-semibold">Edifício residencial</p>
        <ol className="hidden gap-1 rounded-full bg-(--hub-mist) p-1 text-[12.5px] font-semibold md:flex">
          {["1 Medidas", "2 Vista em escala", "3 Danos"].map((t, i) => (
            <li key={t} className={cn("rounded-full px-3.5 py-1.5", i === 2 ? "bg-white" : "text-(--hub-mute)")}>
              {t}
            </li>
          ))}
        </ol>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-(--hub-green) px-3 py-1.5 text-[12px] font-bold">
          <WifiOff className="size-3.5" /> Sem internet
        </span>
      </div>
      <div className="grid min-h-0 flex-1 md:grid-cols-[170px_1fr_250px]">
        <ul className="hidden content-start gap-1 border-r border-(--hub-line) p-3.5 text-[12.5px] font-semibold md:grid">
          <li className="mb-1.5 text-(--hub-mute)">Biblioteca de danos</li>
          {lib.map((d, i) => (
            <li key={d.code} className={cn("flex items-center gap-2 rounded-[9px] px-2.5 py-2", i === 0 && "bg-(--hub-mist)")}>
              <Dot color={d.color} className="size-2.5" /> {d.name}
            </li>
          ))}
        </ul>
        <div className="relative min-h-0 overflow-hidden">
          <DamageImage view="predio" mode="sugestao" box={[0, 940, 1000, 560]} dim className="absolute inset-0" />
          <span className="hub-sweep absolute inset-x-0 top-0 h-[70px]" />
        </div>
        <div className="hidden content-start gap-2 border-l border-(--hub-line) p-3 md:grid">
          <p className="px-1 text-[12.5px] font-semibold">{PREDIO.length} sugestões para revisar</p>
          <Suggestion view="predio" i={1} open />
          <Suggestion view="predio" i={3} />
          <Suggestion view="predio" i={0} />
        </div>
      </div>
    </div>
  );
}

export function ScreenBudget() {
  return (
    <AppFrame active={0} title="Orçamento do tratamento" action="Editar preços">
      <div className="grid h-full gap-4 overflow-hidden bg-(--hub-mist) p-4 sm:p-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)_minmax(0,0.9fr)]">
        <div className="relative hidden min-h-0 overflow-hidden rounded-[16px] md:block">
          <DamageImage labels={false} />
          <Badge className="absolute bottom-3 left-3">{num(TOTAL_AREA)} m² a tratar</Badge>
        </div>
        <div className="min-h-0 overflow-hidden rounded-[16px] bg-white p-5 sm:p-6">
          <p className="text-[13px] text-(--hub-mute)">Total estimado</p>
          <p className="hub-serif mt-1 mb-6 text-[40px] leading-none tabular-nums sm:text-[50px]">{brl(TOTAL_CENTS)}</p>
          <BudgetBars />
        </div>
        <div className="hidden min-h-0 flex-col gap-4 md:flex">
          <div className="rounded-[16px] bg-white p-5">
            <Donut className="mx-auto h-[150px]" />
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-[16px] bg-(--hub-ink) p-5 text-white">
            <p className="text-[14px] font-semibold">Por prazo</p>
            <div className="mt-3 flex h-3 gap-1 overflow-hidden rounded-full">
              {bands.map((r) => (
                <span key={r.b} style={{ flex: Math.max(r.cents, TOTAL_CENTS * 0.05), background: r.c }} />
              ))}
            </div>
            {bands.map((r) => (
              <p key={r.b} className="flex items-center gap-2.5 border-b border-white/12 py-3 text-[13.5px]">
                <Dot color={r.c} className="size-2.5" />
                <span className="flex-1">{r.b}</span>
                <span className="font-semibold tabular-nums">{brl(r.cents)}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </AppFrame>
  );
}

/* ─────────────────── documentos ─────────────────── */

const Line = ({ w }: { w: string }) => <span className="block h-[4px] rounded-full bg-(--hub-fog)" style={{ width: w }} />;

/** Capa do laudo: foto cheia e faixa com o escritório. */
export function CoverPage({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex aspect-[210/297] flex-col justify-end overflow-hidden bg-(--hub-ink) text-white", className)}>
      <img src={IMG.matrizFoto} alt="" className="absolute inset-0 size-full object-cover object-[42%_50%]" />
      <span className="absolute top-[5%] left-[7%] rounded-full bg-white px-3 py-1 text-[9.5px] font-bold text-(--hub-ink)">Seu escritório</span>
      <div className="relative bg-(--hub-orange) p-[7%]">
        <p className="hub-serif text-[21px] leading-[1.02]">Laudo de estado de conservação</p>
        <p className="mt-2 text-[10px] font-semibold">Igreja matriz · projeto de exemplo</p>
      </div>
    </div>
  );
}

/** Página do laudo com mapa, tabela e texto. */
export function ReportPage({ className }: { className?: string }) {
  return (
    <div className={cn("flex aspect-[210/297] flex-col bg-white p-3.5 text-(--hub-ink) ring-1 sm:p-5 ring-(--hub-line)", className)}>
      <div className="flex items-center justify-between text-[8.5px] font-semibold text-(--hub-mute)">
        <span>Seu escritório</span>
        <span>4 · Mapa de danos</span>
      </div>
      <div className="mt-[5%] aspect-[16/10] overflow-hidden rounded-[4px]">
        <DamageImage box={[60, 280, 1230, 770]} />
      </div>
      <div className="mt-[5%] grid gap-1.5">
        <div className="grid grid-cols-[1fr_44px_54px] text-[8px] font-semibold text-(--hub-mute)">
          <span>Dano</span>
          <span className="text-right">Medida</span>
          <span className="text-right">Custo</span>
        </div>
        {BY_TYPE.slice(0, 5).map((r) => (
          <div key={r.code} className="grid grid-cols-[1fr_44px_54px] items-center border-b border-(--hub-fog) pb-1.5 text-[9px]">
            <span className="flex min-w-0 items-center gap-1.5 truncate">
              <Dot color={r.color} className="size-2 rounded-[2px]" /> {r.name}
            </span>
            <span className="text-right tabular-nums">{r.area ? `${num(r.area)} m²` : `${r.count} un.`}</span>
            <span className="text-right tabular-nums">{brl(r.cents)}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto grid gap-1.5 pt-3">
        <Line w="100%" />
        <Line w="94%" />
        <Line w="97%" />
        <Line w="58%" />
      </div>
    </div>
  );
}

/** Prancha A3 com o desenho, os danos hachurados, a legenda e o carimbo. */
export function SheetPage({ className }: { className?: string }) {
  return (
    <div className={cn("grid aspect-[420/297] grid-cols-[minmax(0,1fr)_minmax(0,1fr)_24%] gap-[2%] bg-white p-[2.5%] text-(--hub-ink) ring-1 ring-(--hub-line)", className)}>
      <div className="min-h-0 overflow-hidden border border-(--hub-ink)/40 p-[4%]">
        <FacadeDrawing dims weight={1.3} />
      </div>
      <div className="min-h-0 overflow-hidden border border-(--hub-ink)/40 p-[4%]">
        <FacadeDrawing damage weight={1.1} stroke="#5d6a70" />
      </div>
      <div className="flex min-h-0 min-w-0 flex-col text-[8px]">
        <p className="font-bold">Legenda</p>
        <div className="mt-1.5 grid gap-1">
          {BY_TYPE.map((r) => (
            <span key={r.code} className="flex min-w-0 items-center gap-1.5">
              <Dot color={r.color} className="size-2 rounded-none" />
              <span className="truncate">
                {r.code} {r.name}
              </span>
            </span>
          ))}
        </div>
        <div className="mt-auto border border-(--hub-ink) leading-snug">
          <p className="border-b border-(--hub-ink) bg-(--hub-orange) p-1.5 font-bold text-white">Seu escritório</p>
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

/** 5. Laudo e pranchas prontos. */
export function ScreenReport() {
  return (
    <AppFrame active={5} title="Laudo e pranchas" action="Baixar PDF">
      <div className="relative h-full overflow-hidden bg-(--hub-sand)">
        <div className="mx-auto flex max-w-[1120px] items-start justify-center gap-4 px-4 pt-6 sm:gap-6 sm:pt-9">
          <CoverPage className="w-[215px] shrink-0 -rotate-2 sm:w-[270px]" />
          <ReportPage className="hidden w-[290px] shrink-0 sm:flex" />
          <SheetPage className="mt-10 hidden w-full max-w-[520px] rotate-1 lg:grid" />
        </div>
        <span className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
          <Badge>Laudo em PDF</Badge>
          <Badge>Prancha A3</Badge>
          <Badge>DXF em camadas</Badge>
        </span>
      </div>
    </AppFrame>
  );
}

/* ─────────────────── painéis menores (blocos de cor) ─────────────────── */

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-[14px] bg-white text-(--hub-ink)", className)}>{children}</div>;
}

// cantos do retângulo usado para corrigir a perspectiva, em pixels de 2000 × 1334
const CORNERS: [number, number][] = [
  [395, 500],
  [1612, 500],
  [1727, 915],
  [275, 915],
];

export function PanelCorners() {
  return (
    <div className="absolute inset-0 px-[7%] pt-[8%]">
      <Panel className="h-full rounded-b-none">
        <svg viewBox="150 60 1700 1240" preserveAspectRatio="xMidYMid slice" className="block size-full">
          <image href={IMG.bonfim} width={2000} height={1334} preserveAspectRatio="none" />
          <polygon points={CORNERS.join(" ")} fill="#ff4400" fillOpacity={0.16} stroke="#ff4400" strokeWidth={8} pathLength={1} className="hub-draw" />
          {CORNERS.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={34} fill="#fff" stroke="#ff4400" strokeWidth={8} />
              <text x={x} y={y + 13} fontSize={37} fontWeight={700} textAnchor="middle" fill="#142127">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
      </Panel>
      <Panel className="absolute right-[4%] bottom-[7%] w-[210px] border border-(--hub-line) p-4 sm:w-[240px]">
        <p className="text-[13px] font-semibold">Medida de referência</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 text-[14px] font-semibold">
          <span className="rounded-[9px] bg-(--hub-mist) px-3 py-2">
            <span className="block text-[11.5px] font-normal text-(--hub-mute)">Largura</span>18,00 m
          </span>
          <span className="rounded-[9px] bg-(--hub-mist) px-3 py-2">
            <span className="block text-[11.5px] font-normal text-(--hub-mute)">Altura</span>7,60 m
          </span>
        </div>
      </Panel>
    </div>
  );
}

export function PanelFlat() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[6%]">
      <div className="w-full">
        <Panel className="relative">
          <img src={IMG.bonfimPlana} alt="" className="block w-full" />
          <svg viewBox="0 0 1800 950" className="absolute inset-0 size-full" fill="none">
            {[300, 600, 900, 1200, 1500].map((v) => (
              <path key={v} d={`M${v} 0V950`} stroke="#142127" strokeOpacity={0.14} strokeWidth={3} />
            ))}
            {[240, 540, 840].map((v) => (
              <path key={v} d={`M0 ${v}H1800`} stroke="#142127" strokeOpacity={0.14} strokeWidth={3} />
            ))}
            <path d="M590 450v320M572 450h36M572 770h36" stroke="#ff4400" strokeWidth={9} />
            <path d="M650 330h510M650 312v36M1160 312v36" stroke="#ff4400" strokeWidth={9} />
          </svg>
          <Badge className="absolute top-[26%] left-1/2 -translate-x-1/2 bg-(--hub-orange) text-white">5,10 m entre eixos</Badge>
          <Badge className="absolute top-[60%] left-[17%] bg-(--hub-orange) text-white">3,20 m</Badge>
        </Panel>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>10 mm por pixel</Badge>
          <Badge>Perspectiva corrigida</Badge>
        </div>
      </div>
    </div>
  );
}

export function PanelInputs() {
  const files: [typeof Film, string, string, string, string][] = [
    [Film, "Vídeo do celular", "Vira nuvem de pontos", IMG.rosario, "50% 30%"],
    [ImageIcon, "Foto comum", "Vira fachada em escala", IMG.capela, "60% 45%"],
    [Layers, "Imagem de drone", "Entra já em escala", IMG.ouroPreto, "70% 70%"],
    [Cube, "Modelo 3D ou laser", "GLB, PLY e LAS", IMG.torres, "50% 40%"],
  ];
  return (
    <div className="absolute inset-0 grid grid-cols-2 gap-3 p-[6%]">
      {files.map(([I, a, b, src, pos]) => (
        <div key={a} className="relative min-h-0 overflow-hidden rounded-[14px]">
          <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: pos }} />
          <span className="absolute inset-x-2 bottom-2 rounded-[11px] bg-white p-3 leading-tight">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold sm:text-[15px]">
              <I className="size-4 shrink-0" /> {a}
            </span>
            <span className="mt-1 block text-[12px] text-(--hub-mute) sm:text-[13px]">{b}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

const mancha = PREDIO[5]!;

export function PanelOutline() {
  return (
    <div className="absolute inset-0 px-[7%] pt-[8%]">
      <Panel className="relative h-full rounded-b-none">
        <DamageImage view="predio" damages={[mancha]} box={[220, 410, 560, 520]} labels={false} selected={0} />
        <Cursor label="1 clique" className="top-[27%] left-[42%]" />
      </Panel>
      <Panel className="absolute right-[4%] bottom-[7%] w-[220px] border border-(--hub-line) p-4 sm:w-[250px] sm:p-5">
        <span className="flex items-center gap-2.5 text-[14.5px] font-semibold">
          <Dot color={mancha.color} /> {mancha.name}
        </span>
        <p className="hub-serif mt-3 text-[36px] leading-none tabular-nums">{num(mancha.areaM2!)} m²</p>
        <p className="mt-2 text-[13px] text-(--hub-mute)">{brl(mancha.costCents)} de tratamento</p>
      </Panel>
    </div>
  );
}

export function PanelDetect() {
  return (
    <div className="absolute inset-0 px-[7%] pt-[8%]">
      <Panel className="relative h-full rounded-b-none">
        <DamageImage view="predio" mode="sugestao" box={[0, 640, 1000, 860]} dim />
        <span className="hub-sweep absolute inset-x-0 top-0 h-[80px]" />
      </Panel>
      <div className="absolute right-[4%] bottom-[7%] w-[236px] rounded-[15px] bg-white p-2 text-(--hub-ink) sm:w-[270px]">
        <Suggestion view="predio" i={1} open />
      </div>
    </div>
  );
}

const grow = (k: number) => TORRES.slice(0, 3).map((d) => {
  const cx = d.points.reduce((s, p) => s + p[0], 0) / d.points.length;
  const cy = d.points.reduce((s, p) => s + p[1], 0) / d.points.length;
  return { ...d, points: d.points.map(([x, y]): [number, number] => [cx + (x - cx) * k, cy + (y - cy) * k]) };
});

export function PanelCompare() {
  const box: [number, number, number, number] = [60, 480, 900, 800];
  return (
    <div className="absolute inset-0 flex flex-col p-[6%]">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[14px]">
        <div className="absolute inset-0">
          <DamageImage view="torres" damages={grow(1)} box={box} labels={false} />
        </div>
        <div className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
          <DamageImage view="torres" damages={grow(0.62)} box={box} labels={false} />
        </div>
        <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-white" />
        <span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-white text-(--hub-ink)">
          <MoveDiagonal className="size-5 rotate-45" />
        </span>
        <Badge className="absolute top-3 left-3">Primeira vistoria</Badge>
        <Badge className="absolute top-3 right-3 bg-(--hub-orange) text-white">Vistoria atual</Badge>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {(
          [
            ["Novo", "#ff4400"],
            ["Cresceu", "#f2b81d"],
            ["Estável", "#56636a"],
            ["Sumiu", "#1f9d6b"],
          ] as const
        ).map(([l, c]) => (
          <Badge key={l}>
            <Dot color={c} className="size-2.5" /> {l}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function PanelBudget() {
  return (
    <div className="absolute inset-0 grid gap-3 px-[6%] pt-[7%] sm:grid-cols-[0.62fr_1fr]">
      <Panel className="hidden h-full rounded-b-none sm:block">
        <DamageImage labels={false} box={[60, 280, 780, 1650]} />
      </Panel>
      <Panel className="h-full rounded-b-none p-5 sm:p-7">
        <p className="text-[13px] text-(--hub-mute)">Total estimado</p>
        <p className="hub-serif mt-1 mb-6 text-[clamp(26px,3vw,42px)] leading-none tabular-nums">{brl(TOTAL_CENTS)}</p>
        <BudgetBars />
      </Panel>
    </div>
  );
}

export function PanelPriority() {
  const rows = [...ALL].map((d, i) => ({ d, i })).sort((a, b) => b.d.gut - a.d.gut).slice(0, 6);
  return (
    <div className="absolute inset-0 flex justify-center px-[7%] pt-[7%]">
      <Panel className="h-full w-full max-w-[540px] rounded-b-none p-5 sm:p-7">
        <p className="hub-serif text-[28px] leading-none">O que tratar primeiro</p>
        <ul className="mt-5">
          {rows.map(({ d, i }) => (
            <li key={i} className="flex items-center gap-3.5 border-t border-(--hub-fog) py-2.5 text-[14.5px]">
              <Crop view={i < MATRIZ.length ? "matriz" : "torres"} i={i < MATRIZ.length ? i : i - MATRIZ.length} className="size-11" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{d.name}</span>
                <span className="block text-[12.5px] text-(--hub-mute)">{band(d.gut)}</span>
              </span>
              <span className={cn("grid h-8 w-12 place-items-center rounded-full text-[13.5px] font-bold tabular-nums", d.gut >= 64 ? "bg-(--hub-orange) text-white" : "bg-(--hub-mist)")}>{d.gut}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function PanelReport() {
  return (
    <div className="absolute inset-0">
      <CoverPage className="absolute top-[9%] left-[9%] w-[42%] -rotate-3" />
      <ReportPage className="absolute top-[15%] right-[7%] w-[46%] rotate-2" />
    </div>
  );
}

export function PanelSheet() {
  return (
    <div className="absolute inset-0 grid place-items-center p-[5%]">
      <SheetPage className="w-full max-w-[720px]" />
    </div>
  );
}

export function PanelCloud() {
  return (
    <div className="absolute inset-[5%] overflow-hidden rounded-[14px] bg-[#0d171c]">
      <PointCloud className="absolute inset-0" zoom={1.6} />
      <span className="pointer-events-none absolute bottom-4 left-4 flex flex-wrap gap-2">
        <Badge>89 mil pontos</Badge>
        <Badge className="bg-(--hub-orange) text-white">Beta</Badge>
      </span>
    </div>
  );
}

export function PanelDraw() {
  return (
    <div className="absolute inset-0 px-[6%] pt-[6%]">
      <Panel className="hub-grid relative h-full rounded-b-none">
        <FacadeDrawing dims suggest box={[-40, 760, 1420, 1225]} className="absolute inset-0 p-3" />
        <span className="absolute top-4 right-4 rounded-full bg-(--hub-orange) px-3.5 py-2 text-[12.5px] font-semibold text-white">IA: 2 janelas iguais</span>
      </Panel>
    </div>
  );
}
