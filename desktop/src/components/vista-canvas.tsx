import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import type { SamRegion } from "@/lib/sam/protocol";

type View = { x: number; y: number; w: number; h: number };
export type CanvasHandle = {
  /** Trecho da imagem que está na tela. */
  visible: () => SamRegion;
  zoom: (f: number) => void;
  fit: () => void;
  /** Enquadra um dano, com folga em volta. */
  focus: (pts: [number, number][]) => void;
};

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
      zoom: (f) => zoomAt([view.x + view.w / 2, view.y + view.h / 2], f),
      fit: () => setView({ x: 0, y: 0, w: W, h: H }),
      focus: (pts) => {
        const xs = pts.map((p) => p[0]);
        const ys = pts.map((p) => p[1]);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const w = Math.min(W, Math.max(W / 5, (x1 - x0) * 2.5, ((y1 - y0) * 2.5 * W) / H));
        const h = (w * H) / W;
        const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
        setView({ x: clamp((x0 + x1) / 2 - w / 2, W - w), y: clamp((y0 + y1) / 2 - h / 2, H - h), w, h });
      },
      visible: () => {
        const r = svg.current!.getBoundingClientRect();
        const [ax, ay] = toImage(r.left, r.top);
        const [bx, by] = toImage(r.right, r.bottom);
        const x = Math.max(0, Math.floor(ax));
        const y = Math.max(0, Math.floor(ay));
        return { x, y, w: Math.max(16, Math.min(W, Math.ceil(bx)) - x), h: Math.max(16, Math.min(H, Math.ceil(by)) - y) };
      },
    }));

    return (
      <svg
        ref={svg}
        data-vista
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className={`absolute inset-0 size-full touch-none select-none ${cross ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"}`}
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
        <rect width={W} height={H} fill="none" stroke="#fff" strokeOpacity={0.25} vectorEffect="non-scaling-stroke" />
        {typeof children === "function" ? children(unit) : children}
      </svg>
    );
  },
);
