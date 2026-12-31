"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { DamagePattern, lineStyle } from "@/app/(app)/bens/[id]/ortofotos/[oid]/patterns";
import type { Pt } from "@/lib/geometry";
import type { ReportDamage, ReportView } from "@/lib/report";
import { cn } from "@/lib/utils";

const path = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
type Camera = { s: number; tx: number; ty: number };

/** Contornos dos danos sobre a vista. `unit` = 1 pixel de tela em pixels da imagem. */
export function DamageShapes({ damages, unit, selected, onSelect, outline }: { /** Só o contorno, para a foto do dano ficar visível. */ outline?: boolean; damages: ReportDamage[]; unit: number; selected?: string | null; onSelect?: (id: string) => void }) {
  const types = [...new Map(damages.map((d) => [d.typeId, d])).values()];
  return (
    <>
      <defs>
        {types.map((t) => (
          <DamagePattern key={t.typeId} id={`r-${t.typeId}`} color={t.color} pattern={t.pattern} unit={unit} />
        ))}
      </defs>
      {damages.map((d) => {
        if (!d.points.length) return null;
        const on = selected === d.id;
        const dim = !!selected && !on;
        const click = onSelect && { onClick: () => onSelect(d.id), className: "cursor-pointer" };
        const line = lineStyle(d.pattern);
        return (
          <g key={d.id} opacity={dim ? 0.45 : 1} {...click}>
            {onSelect && <title>{`${d.name} (${d.tag})`}</title>}
            {d.geometry === "area" ? (
              <>
                <polygon points={path(d.points)} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={(on ? 6 : 4) * unit} strokeLinejoin="round" />
                <polygon points={path(d.points)} fill={outline ? "none" : `url(#r-${d.typeId})`} stroke={d.color} strokeWidth={(on ? 3.2 : 1.8) * unit} strokeLinejoin="round" pointerEvents="all" />
              </>
            ) : d.geometry === "linha" ? (
              <>
                {/* faixa invisível larga: acertar uma fissura com o dedo */}
                <polyline points={path(d.points)} fill="none" stroke="transparent" strokeWidth={24 * unit} pointerEvents="stroke" />
                <polyline points={path(d.points)} fill="none" stroke="#fff" strokeOpacity={0.9} strokeWidth={(line.width + (on ? 5 : 3)) * unit} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={path(d.points)} fill="none" stroke={d.color} strokeWidth={(line.width + (on ? 1.5 : 0)) * unit} strokeDasharray={line.dash?.split(" ").map((v) => +v * unit).join(" ")} strokeLinejoin="round" strokeLinecap="round" />
              </>
            ) : (
              <circle cx={d.points[0]![0]} cy={d.points[0]![1]} r={(on ? 10 : 7) * unit} fill={d.color} stroke="#fff" strokeWidth={2.5 * unit} />
            )}
          </g>
        );
      })}
    </>
  );
}

/**
 * Vista em escala com os danos: arrastar, pinça, botões e Ctrl + roda. Enquadrada, deixa a página rolar com um
 * dedo; aproximada, o dedo passa a mover a imagem. Escolher um dano leva a câmera até ele.
 */
export function DamageMap({ view, damages, selected, onSelect, className }: { view: ReportView; damages: ReportDamage[]; selected: string | null; onSelect: (id: string | null) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [cam, setCam] = useState<Camera | null>(null);
  const [smooth, setSmooth] = useState(false);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);

  useLayoutEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
      setCam(null);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit: Camera = size
    ? (() => {
        const s = Math.min((size.w - 24) / view.width, (size.h - 24) / view.height);
        return { s, tx: (size.w - view.width * s) / 2, ty: (size.h - view.height * s) / 2 };
      })()
    : { s: 0.1, tx: 0, ty: 0 };
  const c = cam ?? fit;
  const zoomed = c.s > fit.s * 1.02;

  /** Mantém a imagem dentro da moldura; abaixo do enquadramento, volta a ele. */
  const clamp = useCallback(
    (n: Camera): Camera | null => {
      if (!size || n.s <= fit.s) return null;
      const axis = (t: number, len: number, frame: number) => (len <= frame ? (frame - len) / 2 : Math.min(frame * 0.5, Math.max(frame * 0.5 - len, t)));
      return { s: n.s, tx: axis(n.tx, view.width * n.s, size.w), ty: axis(n.ty, view.height * n.s, size.h) };
    },
    [size, fit.s, view.width, view.height],
  );
  const zoomAt = (k: number, x: number, y: number, ease = true) => {
    const s = Math.min(Math.max(c.s * k, fit.s), Math.max(4, fit.s * 8));
    const r = s / c.s;
    setSmooth(ease);
    setCam(clamp({ s, tx: x - (x - c.tx) * r, ty: y - (y - c.ty) * r }));
  };

  // dano escolhido no mapa, na lista ou no 3D: aproxima até ele, com respiro em volta
  useEffect(() => {
    const d = damages.find((x) => x.id === selected);
    if (!d?.points.length || !size) return;
    const xs = d.points.map((p) => p[0]);
    const ys = d.points.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const s = Math.max(fit.s * 1.4, Math.min(fit.s * 4, size.w / Math.max(60, (x1 - x0) * 2.4), size.h / Math.max(60, (y1 - y0) * 2.4)));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSmooth(true);
    setCam(clamp({ s, tx: size.w / 2 - ((x0 + x1) / 2) * s, ty: size.h / 2 - ((y0 + y1) / 2) * s }));
    // só quando muda a escolha: não brigar com o zoom manual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, view.id, size]);

  // roda: só com Ctrl, para a página continuar rolando (precisa de ouvinte não passivo)
  const wheel = useRef(zoomAt);
  useEffect(() => {
    wheel.current = zoomAt;
  });
  useEffect(() => {
    const el = box.current!;
    const on = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      wheel.current(Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top, false);
    };
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, []);

  const move = (e: React.PointerEvent) => {
    const prev = fingers.current.get(e.pointerId);
    if (!prev) return;
    const others = [...fingers.current].filter(([id]) => id !== e.pointerId).map(([, p]) => p);
    const now = { x: e.clientX, y: e.clientY };
    if (Math.hypot(now.x - prev.x, now.y - prev.y) < 1) return;
    fingers.current.set(e.pointerId, now);
    const r = box.current!.getBoundingClientRect();
    if (others[0]) {
      moved.current = true;
      const o = others[0];
      const k = Math.hypot(now.x - o.x, now.y - o.y) / Math.max(1, Math.hypot(prev.x - o.x, prev.y - o.y));
      zoomAt(k, (now.x + o.x) / 2 - r.left, (now.y + o.y) / 2 - r.top, false);
    } else if (zoomed) {
      moved.current = true;
      setSmooth(false);
      setCam(clamp({ s: c.s, tx: c.tx + now.x - prev.x, ty: c.ty + now.y - prev.y }));
    }
  };
  const up = (e: React.PointerEvent) => void fingers.current.delete(e.pointerId);
  const unit = 1 / c.s;

  return (
    <div
      ref={box}
      onPointerDown={(e) => {
        if (!fingers.current.size) moved.current = false;
        fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      // arrastar não escolhe um dano por engano
      onClickCapture={(e) => {
        if (moved.current && !(e.target as Element).closest("button")) e.stopPropagation();
      }}
      onDoubleClick={(e) => {
        const r = box.current!.getBoundingClientRect();
        zoomAt(2, e.clientX - r.left, e.clientY - r.top);
      }}
      className={cn("relative overflow-hidden bg-canvas select-none", zoomed ? "cursor-grab touch-none active:cursor-grabbing" : "touch-pan-y", className)}
    >
      {size && (
        <div
          className={cn("absolute top-0 left-0 origin-top-left", smooth && "transition-transform duration-500 ease-out motion-reduce:transition-none")}
          style={{ width: view.width, height: view.height, transform: `translate(${c.tx}px, ${c.ty}px) scale(${c.s})` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={view.url} alt={`${view.name}, com ${damages.length} danos marcados`} draggable={false} className="size-full max-w-none" onClick={() => onSelect(null)} />
          <svg viewBox={`0 0 ${view.width} ${view.height}`} className="pointer-events-none absolute inset-0 size-full overflow-visible [&_g]:pointer-events-auto">
            <DamageShapes damages={damages} unit={unit} selected={selected} onSelect={onSelect} />
          </svg>
        </div>
      )}
      <div className="absolute top-3 right-3 grid overflow-hidden rounded-xl border bg-card text-foreground shadow-(--shadow-float)">
        {[
          { label: "Aproximar", icon: Plus, run: () => size && zoomAt(1.6, size.w / 2, size.h / 2), off: false },
          { label: "Afastar", icon: Minus, run: () => size && zoomAt(1 / 1.6, size.w / 2, size.h / 2), off: !zoomed },
          { label: "Ver tudo", icon: Maximize, run: () => { setSmooth(true); setCam(null); onSelect(null); }, off: !zoomed },
        ].map(({ label, icon: Icon, run, off }) => (
          <button key={label} type="button" aria-label={label} title={label} disabled={off} onClick={run} className="grid size-10 place-items-center border-b last:border-b-0 hover:bg-primary-soft disabled:opacity-40">
            <Icon className="size-4" />
          </button>
        ))}
      </div>
      {!zoomed && damages.length > 0 && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit max-w-[90%] rounded-md bg-black/75 px-3 py-1.5 text-center text-[13px] font-medium text-white">
          Toque em uma marca para ver o dano de perto
        </p>
      )}
    </div>
  );
}
