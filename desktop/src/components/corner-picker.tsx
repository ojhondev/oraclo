import { useRef, useState } from "react";
import type { Pt } from "@/lib/rectify";
import { orderCorners } from "../lib/rect";

const LOUPE = 168;
const ZOOM = 4;

/**
 * Marcação dos 4 cantos de um retângulo de medidas conhecidas sobre a foto.
 * Clique para pôr os cantos (em qualquer ordem); arraste para ajustar; a lupa mostra o detalhe.
 */
export function CornerPicker({ url, size, corners, onChange }: { url: string; size: [number, number]; corners: Pt[]; onChange: (c: Pt[]) => void }) {
  const [W, H] = size;
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number; bw: number; bh: number } | null>(null);

  const toImg = (e: React.PointerEvent): Pt | null => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return null;
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    setHover({ x: e.clientX - r.left, y: e.clientY - r.top, bw: r.width, bh: r.height });
    return [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))];
  };

  const r = Math.max(W, H) / 160;
  const ordered = corners.length === 4 ? orderCorners(corners) : corners;

  return (
    <div className="relative inline-block max-w-full select-none">
      <img src={url} alt="Foto da fachada" draggable={false} className="block max-h-[calc(100svh-15rem)] max-w-full rounded-xl bg-canvas" />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 size-full cursor-crosshair touch-none"
        onPointerDown={(e) => {
          const p = toImg(e);
          if (!p) return;
          // perto de um canto: arrasta; senão, cria um canto novo (até 4)
          const near = corners.findIndex((c) => Math.hypot(c[0] - p[0], c[1] - p[1]) < r * 3);
          (e.target as Element).setPointerCapture?.(e.pointerId);
          if (near >= 0) setDrag(near);
          else if (corners.length < 4) {
            onChange([...corners, p]);
            setDrag(corners.length);
          }
        }}
        onPointerMove={(e) => {
          const p = toImg(e);
          if (p && drag !== null) onChange(corners.map((c, i) => (i === drag ? p : c)));
        }}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => {
          if (drag === null) setHover(null);
        }}
      >
        {ordered.length >= 2 && (
          <polygon
            points={ordered.map((p) => p.join(",")).join(" ")}
            fill={ordered.length === 4 ? "rgb(219 120 87 / 0.18)" : "none"}
            stroke="#db7857"
            strokeWidth={r / 2.5}
            strokeLinejoin="round"
          />
        )}
        {corners.map((c, i) => (
          <g key={i}>
            <circle cx={c[0]} cy={c[1]} r={r * 1.6} fill="rgb(20 20 19 / 0.35)" stroke="white" strokeWidth={r / 3} />
            <circle cx={c[0]} cy={c[1]} r={r / 2.5} fill="#db7857" />
          </g>
        ))}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute top-3 left-3 overflow-hidden rounded-full border-2 border-white shadow-lg"
          style={{
            width: LOUPE,
            height: LOUPE,
            backgroundImage: `url(${url})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${hover.bw * ZOOM}px ${hover.bh * ZOOM}px`,
            backgroundPosition: `${LOUPE / 2 - hover.x * ZOOM}px ${LOUPE / 2 - hover.y * ZOOM}px`,
          }}
        >
          <span className="absolute top-1/2 left-0 h-px w-full bg-brand" />
          <span className="absolute top-0 left-1/2 h-full w-px bg-brand" />
        </div>
      )}
    </div>
  );
}
