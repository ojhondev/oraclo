import { Maximize, ZoomIn, ZoomOut } from "lucide-react";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import type { SamRegion } from "@/lib/sam/protocol";

type View = { x: number; y: number; w: number; h: number };
export type CanvasHandle = { visible: () => SamRegion };

/**
 * Vista com zoom (rodinha do mouse) e arraste. O que for desenhado em `children` usa pixels da imagem.
 * `onPoint` só dispara em clique parado; arrastar move a imagem.
 */
export const VistaCanvas = forwardRef<CanvasHandle, { url: string; size: [number, number]; cross?: boolean; onPoint?: (p: [number, number], secondary: boolean) => void; children?: ReactNode | ((unit: number) => ReactNode) }>(
  function VistaCanvas({ url, size: [W, H], cross, onPoint, children }, ref) {
    const svg = useRef<SVGSVGElement>(null);
    const [view, setView] = useState<View>({ x: 0, y: 0, w: W, h: H });
    const [unit, setUnit] = useState(1);
    const press = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);

    /** tela → pixels da imagem */
    const toImage = useCallback((cx: number, cy: number): [number, number] => {
      const m = svg.current!.getScreenCTM()!.inverse();
      const p = new DOMPoint(cx, cy).matrixTransform(m);
      return [p.x, p.y];
    }, []);

    const zoomAt = useCallback(
      ([px, py]: [number, number], f: number) =>
        setView((v) => {
          const w = Math.min(W, Math.max(W / 40, v.w * f));
          const k = w / v.w;
          const h = v.h * k;
          const x = Math.min(W - w, Math.max(0, px - (px - v.x) * k));
          const y = Math.min(H - h, Math.max(0, py - (py - v.y) * k));
          return { x, y, w, h };
        }),
      [W, H],
    );

    useEffect(() => {
      const el = svg.current!;
      const wheel = (e: WheelEvent) => {
        e.preventDefault();
        zoomAt(toImage(e.clientX, e.clientY), e.deltaY > 0 ? 1.2 : 1 / 1.2);
      };
      el.addEventListener("wheel", wheel, { passive: false });
      return () => el.removeEventListener("wheel", wheel);
    }, [toImage, zoomAt]);

    // pixels da imagem por pixel da tela: traços e marcadores ficam do mesmo tamanho em qualquer zoom
    useEffect(() => {
      const el = svg.current!;
      const calc = () => setUnit(1 / (el.getScreenCTM()?.a || 1));
      calc();
      const ro = new ResizeObserver(calc);
      ro.observe(el);
      return () => ro.disconnect();
    }, [view]);

    useImperativeHandle(ref, () => ({
      visible: () => {
        const r = svg.current!.getBoundingClientRect();
        const [ax, ay] = toImage(r.left, r.top);
        const [bx, by] = toImage(r.right, r.bottom);
        const x = Math.max(0, Math.floor(ax));
        const y = Math.max(0, Math.floor(ay));
        return { x, y, w: Math.max(16, Math.min(W, Math.ceil(bx)) - x), h: Math.max(16, Math.min(H, Math.ceil(by)) - y) };
      },
    }));

    const center = (f: number) => zoomAt([view.x + view.w / 2, view.y + view.h / 2], f);
    const tool = "grid size-9 place-items-center rounded-full bg-background/90 text-foreground shadow hover:bg-muted";
    return (
      <div className="relative">
        <svg
          ref={svg}
          data-vista
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          className={`block h-[calc(100svh-10rem)] min-h-80 w-full touch-none rounded-xl bg-canvas select-none ${cross ? "cursor-crosshair" : "cursor-grab"}`}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => (press.current = { x: e.clientX, y: e.clientY, view, moved: false })}
          onPointerMove={(e) => {
            const p = press.current;
            if (!p || !(e.buttons & 1)) return;
            const dx = e.clientX - p.x;
            const dy = e.clientY - p.y;
            if (!p.moved && Math.hypot(dx, dy) < 5) return;
            p.moved = true;
            setView({ ...p.view, x: Math.min(W - p.view.w, Math.max(0, p.view.x - dx * unit)), y: Math.min(H - p.view.h, Math.max(0, p.view.y - dy * unit)) });
          }}
          onPointerUp={(e) => {
            const p = press.current;
            press.current = null;
            if (!p || p.moved || !onPoint) return;
            const [x, y] = toImage(e.clientX, e.clientY);
            if (x >= 0 && y >= 0 && x <= W && y <= H) onPoint([x, y], e.button === 2);
          }}
          onPointerLeave={() => (press.current = null)}
        >
          <image href={url} width={W} height={H} />
          {typeof children === "function" ? children(unit) : children}
        </svg>
        <div className="absolute right-3 bottom-3 flex gap-1.5">
          <button className={tool} title="Afastar" onClick={() => center(1.5)}>
            <ZoomOut className="size-4" />
          </button>
          <button className={tool} title="Aproximar" onClick={() => center(1 / 1.5)}>
            <ZoomIn className="size-4" />
          </button>
          <button className={tool} title="Ver a vista inteira" onClick={() => setView({ x: 0, y: 0, w: W, h: H })}>
            <Maximize className="size-4" />
          </button>
        </div>
      </div>
    );
  },
);
