import { Box, Check, FileText, Film, Image as ImageIcon, LayoutGrid, Layers, Ruler, Search, Settings2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ALL, BY_TYPE, CONVENTO, FACHADA, IMG, TOTAL_AREA, TOTAL_CENTS, band, brl, num, short } from "@/lib/hub/demo";
import type { CaseDamage } from "@/lib/site/carmo";
import { HubMark } from "./brand";

/* Telas do produto desenhadas em HTML e SVG, com os dados reais do caso Carmo. São ilustrações: ficam
   fora da leitura de tela (aria-hidden em quem as usa) e não têm nada clicável. */

const IMGS = { convento: { src: IMG.convento, w: 3872, h: 2592 }, fachada: { src: IMG.fachada, w: 2058, h: 2138 } };

/** Imagem em escala com os danos por cima; os contornos se desenham ao entrar. */
export function DamageImage({
  view,
  damages,
  className,
  box,
  dashed = false,
  labels = true,
}: {
  view: "convento" | "fachada";
  damages: CaseDamage[];
  className?: string;
  /** Recorte [x, y, largura, altura] em pixels da imagem original. */
  box?: [number, number, number, number];
  dashed?: boolean;
  labels?: boolean;
}) {
  const im = IMGS[view];
  const [x, y, w, h] = box ?? [0, 0, im.w, im.h];
  const u = w / 1000; // unidade proporcional ao recorte: traço e etiqueta com o mesmo tamanho aparente
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className={cn("block size-full", className)}>
      <image href={im.src} x={0} y={0} width={im.w} height={im.h} preserveAspectRatio="none" />
      {damages.map((d, i) => {
        const delay = { "--d": `${0.15 + i * 0.12}s` } as React.CSSProperties;
        const cx = d.points.reduce((s, p) => s + p[0], 0) / d.points.length;
        const cy = d.points.reduce((s, p) => s + p[1], 0) / d.points.length;
        return (
          <g key={i}>
            {d.geometry === "area" ? (
              <>
                <polygon points={d.points.join(" ")} fill={d.color} fillOpacity={0.42} className="hub-in" style={{ animationDelay: `${0.5 + i * 0.12}s` }} />
                {dashed ? (
                  <polygon points={d.points.join(" ")} fill="none" stroke="#fff" strokeWidth={3.4 * u} strokeDasharray={`${10 * u} ${7 * u}`} />
                ) : (
                  <polygon points={d.points.join(" ")} fill="none" stroke={d.color} strokeWidth={4 * u} pathLength={1} className="hub-draw" style={delay} />
                )}
              </>
            ) : (
              <circle cx={cx} cy={cy} r={11 * u} fill={d.color} stroke="#fff" strokeWidth={3 * u} />
            )}
            {labels && (
              <g transform={`translate(${cx} ${cy - (d.geometry === "ponto" ? 30 * u : 0)})`}>
                <rect x={-27 * u} y={-13 * u} width={54 * u} height={26 * u} rx={13 * u} fill="#fff" />
                <text y={5.2 * u} fontSize={15 * u} fontWeight={700} textAnchor="middle" fill="#142127">
                  {d.code}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const Dot = ({ color }: { color: string }) => <span className="size-3 shrink-0 rounded-[4px]" style={{ background: color }} />;

/* ─────────────────── telas largas da primeira dobra ─────────────────── */

const SIDE = [LayoutGrid, ImageIcon, Layers, Box, Ruler, FileText, Settings2];

function AppFrame({ active, children }: { active: number; children: React.ReactNode }) {
  return (
    <div className="flex h-full overflow-hidden rounded-t-[20px] bg-white text-left text-(--hub-ink) sm:rounded-[24px]">
      <div className="hidden w-[60px] shrink-0 flex-col items-center gap-1.5 bg-(--hub-ink) py-5 text-white sm:flex">
        <HubMark className="mb-4 h-6" />
        {SIDE.map((I, i) => (
          <span key={i} className={cn("grid size-10 place-items-center rounded-[10px]", i === active ? "bg-white/15" : "text-white/55")}>
            <I className="size-[18px]" />
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

function Bar({ title, action }: { title: string; action: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-4 sm:px-8 sm:pt-7">
      <div className="min-w-0">
        <p className="truncate text-[12.5px] font-medium text-(--hub-mute)">Igreja e Convento do Carmo · Horta</p>
        <p className="hub-serif truncate text-[24px] leading-tight sm:text-[32px]">{title}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="hidden size-10 place-items-center rounded-full bg-(--hub-mist) md:grid">
          <Search className="size-4" />
        </span>
        <span className="hidden rounded-[8px] bg-(--hub-ink) px-4 py-2.5 text-[13.5px] font-semibold text-white sm:block">{action}</span>
      </div>
    </div>
  );
}

/** 1. Projeto: as etapas em fila e os danos por prioridade. */
export function ScreenProject() {
  const steps: [string, string][] = [
    ["2", "Vistas em escala"],
    [String(ALL.length), "Danos marcados"],
    [num(TOTAL_AREA), "m² afetados"],
    [String(ALL.filter((d) => d.gut >= 64).length), "Prioridade imediata"],
    [brl(TOTAL_CENTS), "Orçamento"],
  ];
  const rows = [...ALL].sort((a, b) => b.gut - a.gut).slice(0, 6);
  return (
    <AppFrame active={0}>
      <Bar title="Projeto" action="Gerar laudo" />
      <div className="hub-scroll flex gap-1.5 overflow-x-auto px-5 sm:px-8">
        {steps.map(([n, l], i) => (
          <div key={l} className={cn("min-w-[136px] flex-1 border-t-[3px] px-4 py-4", i === 1 ? "border-(--hub-ink) bg-(--hub-ink) text-white" : "border-(--hub-sky) bg-(--hub-mist)")}>
            <p className={cn("leading-none font-medium whitespace-nowrap tabular-nums", n.length > 7 ? "py-0.5 text-[18px] xl:text-[23px]" : "text-[21px] sm:text-[25px]")}>{n}</p>
            <p className="mt-2 text-[12.5px] leading-tight sm:text-[13.5px]">{l}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 min-h-0 flex-1 overflow-hidden px-5 sm:px-8">
        <div className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-(--hub-line) pb-2.5 text-[11.5px] font-semibold tracking-[0.04em] text-(--hub-mute) uppercase md:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_0.8fr]">
          <span>Dano</span>
          <span className="hidden md:block">Vista</span>
          <span className="hidden md:block">Prazo</span>
          <span className="hidden text-right md:block">Medida</span>
          <span className="text-right">Tratamento</span>
        </div>
        {rows.map((d, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-x-6 border-b border-(--hub-fog) py-3 text-[14px] md:grid-cols-[1.6fr_1fr_0.8fr_0.8fr_0.8fr]">
            <span className="flex min-w-0 items-center gap-3 font-medium">
              <Dot color={d.color} />
              <span className="truncate">{short[d.code]}</span>
            </span>
            <span className="hidden text-(--hub-mute) md:block">{CONVENTO.includes(d) ? "Convento" : "Igreja"}</span>
            <span className="hidden md:block">{band(d.gut)}</span>
            <span className="hidden text-right tabular-nums md:block">{d.areaM2 ? `${num(d.areaM2)} m²` : "1 un."}</span>
            <span className="text-right font-medium tabular-nums">{brl(d.costCents)}</span>
          </div>
        ))}
      </div>
    </AppFrame>
  );
}

// cantos usados na retificação da fachada, em pixels da foto original (3872 × 2592)
const CORNERS: [number, number][] = [
  [808, 430],
  [2379, 770],
  [2555, 2415],
  [725, 2566],
];

/** Foto em perspectiva com os quatro cantos marcados. */
function PhotoCorners({ box = "0 0 3872 2592" }: { box?: string }) {
  return (
    <svg viewBox={box} preserveAspectRatio="xMidYMid slice" className="block size-full">
      <image href={IMG.igreja} width={3872} height={2592} preserveAspectRatio="none" />
      <polygon points={CORNERS.join(" ")} fill="#ff4400" fillOpacity={0.12} stroke="#ff4400" strokeWidth={14} pathLength={1} className="hub-draw" />
      {CORNERS.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={52} fill="#fff" stroke="#ff4400" strokeWidth={14} />
          <text x={x} y={y + 21} fontSize={60} fontWeight={700} textAnchor="middle" fill="#142127">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** 2. Da foto à vista em escala. */
export function ScreenScale() {
  return (
    <AppFrame active={1}>
      <Bar title="Nova vista em escala" action="Salvar vista" />
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-3 px-5 pb-5 sm:gap-5 sm:px-8 sm:pb-8">
        <figure className="flex min-h-0 flex-col">
          <figcaption className="pb-2.5 text-[13px] font-semibold sm:text-[14px]">1. Marque os 4 cantos na foto</figcaption>
          <div className="min-h-0 flex-1 overflow-hidden rounded-[12px]">
            <PhotoCorners box="500 200 2400 2392" />
          </div>
        </figure>
        <figure className="flex min-h-0 flex-col">
          <figcaption className="pb-2.5 text-[13px] font-semibold sm:text-[14px]">2. A fachada fica plana e em escala</figcaption>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-[12px]">
            <DamageImage view="fachada" damages={[]} />
            <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold sm:text-[13px]">8,75 mm por pixel</span>
          </div>
        </figure>
      </div>
    </AppFrame>
  );
}

/** 3. Mapa de danos. */
export function ScreenMap() {
  return (
    <AppFrame active={2}>
      <Bar title="Mapa de danos" action="Prancha PDF" />
      <div className="grid min-h-0 flex-1 md:grid-cols-[1fr_290px]">
        <div className="relative min-h-0 overflow-hidden bg-(--hub-ink)">
          <DamageImage view="convento" damages={CONVENTO} box={[380, 520, 2900, 1940]} />
        </div>
        <div className="hidden min-h-0 overflow-hidden px-6 md:block">
          {CONVENTO.map((d, i) => (
            <div key={i} className="flex items-center gap-3 border-b border-(--hub-fog) py-3 text-[14px]">
              <Dot color={d.color} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{short[d.code]}</span>
                <span className="block text-[12.5px] text-(--hub-mute)">{d.areaM2 ? `${num(d.areaM2)} m²` : "1 un."}</span>
              </span>
              <span className="text-[13px] tabular-nums">{brl(d.costCents)}</span>
            </div>
          ))}
        </div>
      </div>
    </AppFrame>
  );
}

/** Barras do orçamento por tipo de dano. */
export function BudgetBars({ limit = 6 }: { limit?: number }) {
  const max = BY_TYPE[0]!.cents;
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {BY_TYPE.slice(0, limit).map((r) => (
        <li key={r.code}>
          <div className="flex items-baseline justify-between gap-3 text-[13.5px] sm:text-[14.5px]">
            <span className="min-w-0 truncate font-medium">
              {r.name} <span className="font-normal text-(--hub-mute)">· {r.area ? `${num(r.area)} m²` : `${r.count} un.`}</span>
            </span>
            <span className="shrink-0 tabular-nums">{brl(r.cents)}</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-(--hub-mist)">
            <div className="h-2 rounded-full" style={{ width: `${(r.cents / max) * 100}%`, background: r.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 4. Orçamento por tipo e por prazo. */
export function ScreenBudget() {
  const bands = ["Imediata", "Curto prazo", "Médio prazo"].map((b) => {
    const l = ALL.filter((d) => band(d.gut) === b);
    return { b, n: l.length, cents: l.reduce((s, d) => s + d.costCents, 0) };
  });
  return (
    <AppFrame active={4}>
      <Bar title="Orçamento do tratamento" action="Editar preços" />
      <div className="grid min-h-0 flex-1 gap-6 overflow-hidden px-5 pb-6 sm:px-8 md:grid-cols-[1fr_1.5fr] md:gap-12">
        <div className="min-w-0">
          <p className="text-[13.5px] font-medium text-(--hub-mute)">Total estimado</p>
          <p className="hub-serif mt-1 text-[40px] leading-none tabular-nums sm:text-[58px]">{brl(TOTAL_CENTS)}</p>
          <div className="mt-6 hidden md:block">
            {bands.map((r) => (
              <div key={r.b} className="flex items-center justify-between border-t border-(--hub-line) py-3.5 text-[14.5px]">
                <span className="font-medium">{r.b}</span>
                <span className="text-(--hub-mute)">{r.n} danos</span>
                <span className="tabular-nums">{brl(r.cents)}</span>
              </div>
            ))}
          </div>
        </div>
        <BudgetBars />
      </div>
    </AppFrame>
  );
}

/* ─────────────────── documentos ─────────────────── */

const Line = ({ w }: { w: string }) => <span className="block h-[5px] rounded-full bg-(--hub-fog)" style={{ width: w }} />;

/** Página do laudo em A4. */
export function ReportPage({ className }: { className?: string }) {
  return (
    <div className={cn("flex aspect-[210/297] flex-col bg-white p-[7%] text-(--hub-ink) ring-1 ring-(--hub-line)", className)}>
      <div className="flex items-center justify-between text-[9px] font-semibold text-(--hub-mute)">
        <span>Seu escritório</span>
        <span>Vistoria de 27/08/2010</span>
      </div>
      <p className="hub-serif mt-[7%] text-[21px] leading-[1.05]">Laudo de estado de conservação</p>
      <p className="mt-1.5 text-[10px] text-(--hub-mute)">Igreja e Convento do Carmo, Horta</p>
      <div className="mt-[6%] aspect-[16/10] overflow-hidden rounded-[4px]">
        <DamageImage view="convento" damages={CONVENTO} box={[380, 520, 2900, 1812]} labels={false} />
      </div>
      <div className="mt-[6%] grid gap-1.5">
        {BY_TYPE.slice(0, 4).map((r) => (
          <div key={r.code} className="flex items-center gap-2 border-b border-(--hub-fog) pb-1.5 text-[9.5px]">
            <span className="size-2 rounded-[2px]" style={{ background: r.color }} />
            <span className="min-w-0 flex-1 truncate">{r.name}</span>
            <span className="tabular-nums">{brl(r.cents)}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto grid gap-1.5 pt-3">
        <Line w="100%" />
        <Line w="92%" />
        <Line w="64%" />
      </div>
    </div>
  );
}

/** Prancha com a vista, a legenda e o carimbo. */
export function SheetPage({ className }: { className?: string }) {
  return (
    <div className={cn("grid aspect-[420/297] grid-cols-[minmax(0,1fr)_26%] gap-[3%] bg-white p-[3.5%] text-(--hub-ink) ring-1 ring-(--hub-line)", className)}>
      <div className="overflow-hidden border border-(--hub-ink)">
        <DamageImage view="fachada" damages={FACHADA} box={[0, 700, 2058, 1438]} />
      </div>
      <div className="flex min-w-0 flex-col text-[8.5px]">
        <p className="font-bold">Legenda</p>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-1.5">
          {BY_TYPE.map((r) => (
            <span key={r.code} className="flex min-w-0 items-center gap-1.5">
              <span className="size-2 shrink-0" style={{ background: r.color }} />
              <span className="truncate">
                {r.code} {r.name}
              </span>
            </span>
          ))}
        </div>
        <div className="mt-auto border border-(--hub-ink) p-1.5 leading-snug">
          <p className="font-bold">Fachada principal</p>
          <p>Mapa de danos</p>
          <p>Folha A3</p>
        </div>
      </div>
    </div>
  );
}

/** 5. Laudo e prancha prontos. */
export function ScreenReport() {
  return (
    <AppFrame active={5}>
      <Bar title="Laudo e pranchas" action="Baixar tudo" />
      <div className="relative min-h-0 flex-1 overflow-hidden bg-(--hub-sand)">
        <div className="mx-auto flex max-w-[1000px] items-start justify-center gap-5 px-5 pt-6 sm:gap-8 sm:pt-9">
          <ReportPage className="w-[210px] shrink-0 sm:w-[290px]" />
          <SheetPage className="hidden w-full max-w-[560px] md:grid" />
        </div>
      </div>
    </AppFrame>
  );
}

/* ─────────────────── painéis menores (cartões coloridos) ─────────────────── */

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("overflow-hidden rounded-[14px] bg-white text-(--hub-ink)", className)}>{children}</div>;
}

export function PanelCorners() {
  return (
    <div className="absolute inset-0 px-[8%] pt-[9%]">
      <Panel className="h-full rounded-b-none">
        <PhotoCorners />
      </Panel>
      <Panel className="absolute right-[4%] bottom-[7%] w-[210px] border border-(--hub-line) p-5 sm:w-[240px]">
        <p className="text-[13px] font-semibold">Medidas do retângulo</p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-[13px]">
          <span className="rounded-[8px] bg-(--hub-mist) px-3 py-2">
            <span className="block text-[11.5px] text-(--hub-mute)">Largura</span>18,00 m
          </span>
          <span className="rounded-[8px] bg-(--hub-mist) px-3 py-2">
            <span className="block text-[11.5px] text-(--hub-mute)">Altura</span>18,70 m
          </span>
        </div>
      </Panel>
    </div>
  );
}

export function PanelFlat() {
  return (
    <div className="absolute inset-0 flex justify-center pt-[8%]">
      <Panel className="relative h-full w-[74%] rounded-b-none">
        <DamageImage view="fachada" damages={[]} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {[20, 40, 60, 80].map((v) => (
            <path key={v} d={`M${v} 0V100M0 ${v}H100`} stroke="#fff" strokeOpacity={0.55} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <span className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-(--hub-ink) px-4 py-1.5 text-[13px] font-semibold text-white">18,00 m</span>
      </Panel>
    </div>
  );
}

export function PanelVideo() {
  const files: [typeof Film, string, string][] = [
    [Film, "Vídeo da fachada", "Vira quadros nítidos"],
    [ImageIcon, "Fotos de celular", "JPG e PNG"],
    [Layers, "Ortofoto de drone", "Entra já em escala"],
    [Box, "Modelo 3D", "GLB e PLY, em beta"],
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[7%]">
      <Panel className="w-full max-w-[460px] p-6 sm:p-7">
        <p className="hub-serif text-[27px]">O que você já tem</p>
        <ul className="mt-4">
          {files.map(([I, a, b]) => (
            <li key={a} className="flex items-center gap-4 border-t border-(--hub-fog) py-3.5">
              <span className="grid size-10 place-items-center rounded-[10px] bg-(--hub-mist)">
                <I className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{a}</span>
                <span className="block text-[13px] text-(--hub-mute)">{b}</span>
              </span>
              <Check className="size-4" />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

const bio = CONVENTO[0]!;

export function PanelOutline() {
  return (
    <div className="absolute inset-0 px-[8%] pt-[9%]">
      <Panel className="h-full rounded-b-none">
        <DamageImage view="convento" damages={[bio]} box={[1380, 740, 1080, 760]} labels={false} />
      </Panel>
      <Panel className="absolute right-[4%] bottom-[8%] w-[220px] border border-(--hub-line) p-5 sm:w-[250px]">
        <span className="flex items-center gap-2.5 text-[14.5px] font-semibold">
          <Dot color={bio.color} /> {short.BIO}
        </span>
        <p className="hub-serif mt-3 text-[34px] leading-none tabular-nums">{num(bio.areaM2!)} m²</p>
        <p className="mt-2 text-[13px] text-(--hub-mute)">{brl(bio.costCents)} de tratamento</p>
      </Panel>
    </div>
  );
}

export function PanelDetect() {
  return (
    <div className="absolute inset-0 px-[8%] pt-[9%]">
      <Panel className="h-full rounded-b-none">
        <DamageImage view="convento" damages={[CONVENTO[2]!, CONVENTO[3]!]} box={[2180, 1500, 1250, 960]} dashed labels={false} />
      </Panel>
      <Panel className="absolute right-[4%] bottom-[8%] w-[230px] border border-(--hub-line) p-5 sm:w-[270px]">
        <span className="flex items-center gap-2 text-[14.5px] font-semibold">
          <Sparkles className="size-4" /> Sugestão da IA
        </span>
        <p className="mt-2 text-[14px] leading-5 text-(--hub-mute)">Sujidade em 2,85 m². Confere?</p>
        <div className="mt-4 flex gap-2 text-[13px] font-semibold">
          <span className="rounded-full bg-(--hub-ink) px-4 py-2 text-white">Aceitar</span>
          <span className="rounded-full border border-(--hub-line) px-4 py-2">Rejeitar</span>
        </div>
      </Panel>
    </div>
  );
}

export function PanelCompare() {
  const rows: [string, string][] = [
    ["Novo", "#ff4400"],
    ["Cresceu", "#c8742a"],
    ["Estável", "#56636a"],
    ["Diminuiu", "#5fa8a8"],
    ["Sumiu", "#4d8a3a"],
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[7%]">
      <Panel className="w-full max-w-[480px] p-6 sm:p-7">
        <p className="hub-serif text-[27px]">Entre uma vistoria e outra</p>
        <p className="mt-1 text-[14px] text-(--hub-mute)">Cada dano recebe uma situação:</p>
        <ul className="mt-4">
          {rows.map(([l, c]) => (
            <li key={l} className="flex items-center gap-3.5 border-t border-(--hub-fog) py-3 text-[15.5px] font-semibold">
              <Dot color={c} /> {l}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function PanelBudget() {
  return (
    <div className="absolute inset-0 flex justify-center px-[7%] pt-[8%]">
      <Panel className="h-full w-full max-w-[520px] rounded-b-none p-6 sm:p-8">
        <p className="text-[13.5px] font-medium text-(--hub-mute)">Total estimado</p>
        <p className="hub-serif mt-1 mb-6 text-[44px] leading-none tabular-nums">{brl(TOTAL_CENTS)}</p>
        <BudgetBars />
      </Panel>
    </div>
  );
}

export function PanelPriority() {
  const rows = [...ALL].sort((a, b) => b.gut - a.gut).slice(0, 6);
  return (
    <div className="absolute inset-0 flex justify-center px-[7%] pt-[8%]">
      <Panel className="h-full w-full max-w-[520px] rounded-b-none p-6 sm:p-8">
        <p className="hub-serif text-[29px]">O que tratar primeiro</p>
        <ul className="mt-4">
          {rows.map((d, i) => (
            <li key={i} className="flex items-center gap-4 border-t border-(--hub-fog) py-3 text-[14.5px]">
              <span className={cn("grid h-8 w-12 place-items-center rounded-full text-[13.5px] font-bold tabular-nums", d.gut >= 64 ? "bg-(--hub-orange) text-white" : "bg-(--hub-mist)")}>{d.gut}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{short[d.code]}</span>
              <span className="text-[13px] text-(--hub-mute)">{band(d.gut)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function PanelReport() {
  return (
    <div className="absolute inset-0 flex justify-center pt-[8%]">
      <ReportPage className="h-fit w-[62%] max-w-[360px]" />
    </div>
  );
}

export function PanelSheet() {
  return (
    <div className="absolute inset-0 grid place-items-center p-[7%]">
      <SheetPage className="w-full max-w-[620px]" />
    </div>
  );
}
