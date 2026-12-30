import { cn } from "@/lib/utils";
import { CONVENTO, short } from "@/lib/hub/demo";
import { HubMark } from "./brand";
import { DamageImage } from "./screens";

/* Ilustrações próprias do HubScan. Todas decorativas (aria-hidden). */

/** Selo em estrela que gira devagar, com um símbolo parado no meio. */
export function Sticker({ className, fill = "#ff4400", children }: { className?: string; fill?: string; children?: React.ReactNode }) {
  const n = 14;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? 40 : 50;
    const a = (i / (n * 2)) * Math.PI * 2;
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <span aria-hidden className={cn("relative grid size-16 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 100 100" className="hub-spin absolute inset-0 size-full">
        <polygon points={pts} fill={fill} />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Seta solta, desenhada como a mão. */
export function Squiggle({ className, color = "#ff4400" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 220 110" aria-hidden className={cn("h-auto w-[180px]", className)} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 62C26 14 66 6 92 40s46 62 82 44c18-9 27-28 30-50" />
      <path d="M184 46l20-14 9 23" />
    </svg>
  );
}

/** Fachada em linhas de projeto: o que sai da vista em escala para o CAD. */
export function Elevation({ className, stroke = "#142127", dims = true, layers = false }: { className?: string; stroke?: string; dims?: boolean; layers?: boolean }) {
  const win = (x: number, y: number, w: number, h: number, arch = false) => (
    <g key={`${x}-${y}`}>
      {arch ? <path d={`M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`} /> : <rect x={x} y={y} width={w} height={h} />}
      <path d={`M${x + w / 2} ${y + (arch ? 2 : 0)}V${y + h}M${x} ${y + h * 0.42}H${x + w}M${x} ${y + h * 0.72}H${x + w}`} strokeWidth={0.8} />
      <path d={`M${x - 4} ${y + h + 3}H${x + w + 4}`} />
    </g>
  );
  return (
    <svg viewBox="0 0 480 400" aria-hidden className={cn("block h-auto w-full", className)} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round">
      {layers && (
        <g stroke="none">
          <path d="M196 214q22-9 40 3 9 24-3 45-22 11-40-3-7-26 3-45z" fill="#2f6b4f" fillOpacity={0.5} />
          <path d="M112 206h22v70h-22z" fill="#c8742a" fillOpacity={0.55} />
          <path d="M96 332h70v18H96z" fill="#55524c" fillOpacity={0.45} />
        </g>
      )}
      <path d="M60 96h360v254H60zM52 88h376v8H52zM60 196h360M52 192h376v8H52zM60 292h360" />
      <path d="M150 88c4-26 28-20 40-40 10-18 26-30 50-30s40 12 50 30c12 20 36 14 40 40z" />
      <circle cx="240" cy="58" r="15" />
      <path d="M60 88V60q24-34 48 0v28M372 88V60q24-34 48 0v28M84 42V30M396 42V30" />
      <path d="M108 96v254M372 96v254" />
      {[142, 226, 310].map((x) => win(x, 120, 28, 62, x === 226))}
      {[142, 226, 310].map((x) => win(x, 216, 28, 62))}
      {win(72, 116, 24, 58, true)}
      {win(384, 116, 24, 58, true)}
      {[150, 218, 286].map((x) => (
        <path key={x} d={`M${x} 350v-24a22 22 0 0 1 44 0v24M${x + 22} 304v46`} />
      ))}
      <path d="M130 350h220v6H124v-6zM118 356h244v6H118z" />
      {dims && (
        <g stroke="#ff4400" strokeWidth={1.3}>
          <path d="M60 380h360M60 374v12M420 374v12M108 376v8M372 376v8M448 88v262M442 88h12M442 350h12M444 196h8M444 292h8" />
          <g fill="#ff4400" stroke="none" fontSize="11" fontWeight={700} textAnchor="middle">
            <text x="240" y="396">18,00 m</text>
            <text transform="translate(465 220) rotate(90)">13,10 m</text>
          </g>
        </g>
      )}
    </svg>
  );
}

/** Celular com a vista e a lista de danos. */
export function Phone({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("w-[290px] rounded-[46px] bg-(--hub-ink) p-[10px] text-left text-(--hub-ink)", className)}>
      <div className="relative overflow-hidden rounded-[37px] bg-white">
        <span className="absolute top-2.5 left-1/2 z-10 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-(--hub-ink)" />
        <div className="flex items-end justify-between bg-(--hub-orange) px-5 pt-11 pb-4 text-white">
          <span>
            <span className="block text-[12px] font-semibold">Convento do Carmo</span>
            <span className="hub-serif block text-[25px] leading-none">Mapa de danos</span>
          </span>
          <HubMark className="h-5 [--beam:#142127]" />
        </div>
        <div className="aspect-[5/4]">
          <DamageImage view="convento" damages={CONVENTO} box={[1300, 640, 1700, 1360]} labels={false} />
        </div>
        <ul className="px-5 pb-6">
          {CONVENTO.slice(0, 4).map((d, i) => (
            <li key={i} className="flex items-center gap-2.5 border-b border-(--hub-fog) py-3 text-[13.5px] font-semibold">
              <span className="size-3 rounded-[4px]" style={{ background: d.color }} />
              <span className="flex-1">{short[d.code]}</span>
              <span className="font-medium text-(--hub-mute)">{d.areaM2 ? `${d.areaM2.toLocaleString("pt-BR")} m²` : "1 un."}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
