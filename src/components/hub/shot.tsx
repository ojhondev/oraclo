import { cn } from "@/lib/utils";
import { MATRIZ, blob, type Damage } from "@/lib/hub/demo";
import TELAS from "@/lib/hub/telas.json";

/* eslint-disable @next/next/no-img-element */
/* Prints reais da plataforma (scripts/site-shots.mjs) com a animação por cima. O print sai sem as manchas; o contorno,
   a varredura e o cursor são desenhados aqui, nas mesmas posições que a tela real usa. */

type Rect = [number, number, number, number];
type Entry = { w: number; h: number; at?: { foto?: Rect; tela?: Rect } };
const T = TELAS as unknown as Record<string, Entry>;
export type ShotName = keyof typeof TELAS;

/** Setas do mouse e etiqueta, em px da tela. */
function Pointer({ x, y, label, k }: { x: number; y: number; label?: string; k: number }) {
  const w = (label?.length ?? 0) * 7.4 + 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} className="hub-cursor">
      <path d="M0 0l20 11-9 2.6L7 22z" fill="#201515" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
      {label && (
        <g transform="translate(18 20)">
          <rect width={w} height={26} rx={13} fill="#201515" />
          <text x={w / 2} y={17.5} fontSize={13} fontWeight={600} textAnchor="middle" fill="#fff">
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

/** Manchas da fachada desenhadas uma a uma sobre a foto do print. */
function Outlines({ foto, damages, tags, k, handles }: { foto: Rect; damages: Damage[]; tags?: boolean; k: number; handles?: boolean }) {
  const s = foto[2] / 1350;
  const u = k / s;
  return (
    <g transform={`translate(${foto[0]} ${foto[1]}) scale(${s})`}>
      {damages.map((d, i) => {
        const pts = d.points.length > 2 ? d.points : box(d.points[0]!);
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        const path = blob(pts);
        const at = { "--d": `${0.3 + i * 0.28}s` } as React.CSSProperties;
        return (
          <g key={i} style={at}>
            <path d={path} fill={d.color} className="hub-fillin" />
            <path d={path} fill="none" stroke="#fff" strokeWidth={4.6 * u} pathLength={1} className="hub-trace" />
            <path d={path} fill="none" stroke={d.color} strokeWidth={2.2 * u} pathLength={1} className="hub-trace" />
            {handles && pts.map((p, j) => <rect key={j} x={p[0] - 4.5 * u} y={p[1] - 4.5 * u} width={9 * u} height={9 * u} fill="#fff" stroke="#201515" strokeWidth={1.6 * u} className="hub-tag" />)}
            {tags && (
              <g className="hub-tag">
                <g transform={`translate(${cx} ${cy}) scale(${u})`}>
                  <rect x={-28} y={-13} width={56} height={26} rx={13} fill="#fff" />
                  <circle cx={-15} r={4.5} fill={d.color} />
                  <text x={7} y={4.6} fontSize={13} fontWeight={700} textAnchor="middle" fill="#201515">
                    {d.conf}%
                  </text>
                </g>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

const box = ([x, y]: [number, number]): [number, number][] => [[x - 30, y - 26], [x + 26, y - 32], [x + 34, y + 20], [x - 22, y + 30]];

export type ShotProps = {
  name: ShotName;
  className?: string;
  /** Desenha as manchas da IA sobre a foto. */
  outline?: boolean | "um";
  /** Porcentagem de confiança em cada mancha. */
  tags?: boolean;
  /** Faixa que percorre a foto, como na detecção. */
  sweep?: boolean;
  cursor?: { x: number; y: number; label?: string };
  /** Tamanho dos traços e etiquetas em relação à tela. */
  k?: number;
  /** Que parte fica à mostra quando o quadro é menor que o print. */
  align?: "left" | "center" | "right";
  eager?: boolean;
  children?: React.ReactNode;
};

const POS = { left: "0% 0%", center: "50% 0%", right: "100% 0%" };
const PAR = { left: "xMinYMin", center: "xMidYMin", right: "xMaxYMin" };

/** Um print com a camada animada. Ocupa o quadro inteiro de quem o usa. */
export function Shot({ name, className, outline, tags, sweep, cursor, k = 1, align = "left", eager, children }: ShotProps) {
  const t = T[name]!;
  const { foto, tela } = t.at ?? {};
  const id = `corte-${name}`;
  const list = outline === "um" ? MATRIZ.filter((d) => d.code === "UMD").slice(0, 1) : MATRIZ;
  return (
    <span className={cn("absolute inset-0 block overflow-hidden bg-[#fffefb]", className)}>
      <img src={`/hub/telas/${name}.webp`} alt="" width={t.w} height={t.h} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: POS[align] }} />
      {(outline || sweep || cursor || children) && (
        <svg viewBox={`0 0 ${t.w} ${t.h}`} preserveAspectRatio={`${PAR[align]} slice`} className="absolute inset-0 size-full">
          {tela && (
            <defs>
              <clipPath id={id}>
                <rect x={tela[0]} y={tela[1]} width={tela[2]} height={tela[3]} />
              </clipPath>
              <linearGradient id={`${id}-l`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ff4400" stopOpacity={0} />
                <stop offset="1" stopColor="#ff4400" stopOpacity={0.5} />
              </linearGradient>
            </defs>
          )}
          <g clipPath={tela ? `url(#${id})` : undefined}>
            {foto && outline && <Outlines foto={foto} damages={list} tags={tags} k={k} handles={outline === "um"} />}
            {foto && tela && sweep && (
              <g className="hub-scan" style={{ "--scan": `${tela[3] + 110}px` } as React.CSSProperties}>
                <rect x={foto[0]} y={tela[1] - 110} width={foto[2]} height={110} fill={`url(#${id}-l)`} />
                <rect x={foto[0]} y={tela[1] - 2} width={foto[2]} height={2.5} fill="#fff" />
              </g>
            )}
          </g>
          {children}
          {cursor && <Pointer {...cursor} k={k} />}
        </svg>
      )}
    </span>
  );
}

/** Tela larga no computador e a tela real do celular no celular. */
export function ScreenShot({ wide, tall }: { wide: ShotProps; tall: ShotProps }) {
  return (
    <>
      <span className="absolute inset-0 max-sm:hidden">
        <Shot {...wide} />
      </span>
      <span className="absolute inset-0 sm:hidden">
        <Shot {...tall} />
      </span>
    </>
  );
}

/** Print dentro de um bloco de cor: janela que sai pela base. */
export function ShotPanel(p: ShotProps) {
  return (
    <span className="absolute inset-x-[6%] top-[7%] bottom-0 block overflow-hidden rounded-t-[12px] shadow-[0_18px_50px_rgb(20_33_39/0.18)]">
      <Shot {...p} />
    </span>
  );
}

/** Print dentro do celular. */
export function ShotPhone({ className, ...p }: ShotProps) {
  return (
    <span aria-hidden className={cn("block w-[268px] rounded-[40px] bg-[#0b1418] p-[9px]", className)}>
      <span className="relative block aspect-[390/823] overflow-hidden rounded-[32px]">
        <Shot {...p} />
      </span>
    </span>
  );
}
