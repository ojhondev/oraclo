import { ArrowLeft, Check, Hand, Loader2, Maximize, RotateCcw, ScanSearch, Undo2, Trash2, WandSparkles, X, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { RectifyEngine } from "@/lib/rectify-client";
import { runDetection } from "@/lib/detect/client";
import { fmtPrecision, type Pt } from "@/lib/rectify";
import type { Route } from "../App";
import { CornerPicker } from "../components/corner-picker";
import { Button, cx, Field, Input, Notice, Swatch } from "../components/ui";
import { VistaCanvas, type CanvasHandle } from "../components/vista-canvas";
import { AREA_TYPES, damageType, fmt, measure } from "../lib/damages";
import { planRectification } from "../lib/rect";
import { getProject, saveProject } from "../lib/store";
import { useContour } from "../lib/use-contour";
import { useObjectUrl } from "../lib/use-object-url";
import { uid, type Damage, type DamageStatus, type Project, type Vista } from "../lib/types";

type Step = "medidas" | "vista" | "danos";
const STEPS: { id: Step; label: string }[] = [
  { id: "medidas", label: "Medidas" },
  { id: "vista", label: "Vista em escala" },
  { id: "danos", label: "Danos" },
];

const num = (s: string) => Number(s.replace(",", "."));
const br = (n: number) => String(Math.round(n * 1000) / 1000).replace(".", ",");

export function VistaFlow({ projectId, vistaId, go }: { projectId: string; vistaId: string; go: (r: Route) => void }) {
  const [p, setP] = useState<Project | null>(null);
  const v = p?.vistas.find((x) => x.id === vistaId) ?? null;
  const [step, setStep] = useState<Step | null>(null);

  useEffect(() => {
    void getProject(projectId).then((x) => {
      const vv = x?.vistas.find((y) => y.id === vistaId);
      if (!x || !vv) return go({ screen: "project", id: projectId });
      setP(x);
      setStep(!vv.rect ? "medidas" : vv.detectedAt === null ? "vista" : "danos");
    });
  }, [projectId, vistaId, go]);

  async function update(patch: Partial<Vista>) {
    if (!p) return;
    setP(await saveProject({ ...p, vistas: p.vistas.map((x) => (x.id === vistaId ? { ...x, ...patch } : x)) }));
  }

  if (!p || !v || !step) return null;
  const back = () => go({ screen: "project", id: p.id });

  return (
    <div className="flex h-svh min-h-0 flex-col">
      <header className="flex items-center gap-2 border-b bg-background px-4 py-2">
        <Button variant="ghost" size="icon" aria-label="Voltar ao projeto" title="Voltar ao projeto" onClick={back}>
          <ArrowLeft />
        </Button>
        <div className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-[13px] text-muted-foreground">{p.name} · mapa de danos</span>
          <span className="truncate text-[17px] font-semibold tracking-[-0.02em]">{v.name}</span>
        </div>
        <nav aria-label="Etapas da vista" className="flex rounded-xl bg-muted p-1">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              disabled={s.id !== "medidas" && !v.rect}
              aria-current={step === s.id ? "step" : undefined}
              onClick={() => setStep(s.id)}
              className={cx("flex h-9 items-center gap-1.5 rounded-md px-4 text-[14px] font-medium transition-colors disabled:opacity-40", step === s.id ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground enabled:hover:text-foreground")}
            >
              <span className={"tabular-nums"}>{i + 1}</span> {s.label}
            </button>
          ))}
        </nav>
        <div className="flex flex-1 justify-end">
          {step === "danos" && (
            <Button size="sm" variant="outline" onClick={back}>
              <Check /> Concluir
            </Button>
          )}
        </div>
      </header>
      {step === "medidas" && <Medidas v={v} onDone={async (patch) => (await update(patch), setStep("vista"))} />}
      {step === "vista" && <VistaStep v={v} update={update} onRedo={() => setStep("medidas")} onDanos={() => setStep("danos")} />}
      {step === "danos" && <Danos v={v} update={update} onFinish={back} />}
    </div>
  );
}

/** Foto em tela cheia no fundo escuro e painel de trabalho à direita, como no editor do site. */
function Stage({ left, canvas, children }: { left?: ReactNode; canvas: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1">
      {left}
      <div className="relative min-w-0 flex-1 overflow-hidden bg-canvas">{canvas}</div>
      <aside className="thin-scroll flex w-[340px] shrink-0 flex-col gap-5 overflow-y-auto border-l bg-background p-5">{children}</aside>
    </div>
  );
}

function ToolBtn({ active, className, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return <button type="button" title={props["aria-label"]} className={cx("grid size-9 place-items-center rounded-md disabled:opacity-40", active ? "bg-primary text-primary-foreground" : "hover:bg-muted", className)} {...props} />;
}

function Tools({ canvas, children }: { canvas: RefObject<CanvasHandle | null>; children?: ReactNode }) {
  return (
    <div className="absolute top-3 left-3 flex items-center gap-1 rounded-xl border bg-background p-1 text-foreground [&_svg]:size-[18px]">
      <ToolBtn aria-label="Aproximar" onClick={() => canvas.current?.zoom(1 / 1.4)}>
        <ZoomIn />
      </ToolBtn>
      <ToolBtn aria-label="Afastar" onClick={() => canvas.current?.zoom(1.4)}>
        <ZoomOut />
      </ToolBtn>
      <ToolBtn aria-label="Ver a vista inteira" onClick={() => canvas.current?.fit()}>
        <Maximize />
      </ToolBtn>
      {children}
    </div>
  );
}

const Hint = ({ children }: { children: ReactNode }) => <p className="max-w-full rounded-2xl bg-[#201515] px-4 py-2 text-center text-[13.5px] font-medium text-balance text-white">{children}</p>;

/* ───────────── 1. medidas ───────────── */

function Medidas({ v, onDone }: { v: Vista; onDone: (patch: Partial<Vista>) => Promise<void> }) {
  const url = useObjectUrl(v.photo);
  const [corners, setCorners] = useState<Pt[]>(v.rect?.corners ?? []);
  const [w, setW] = useState(v.rect ? br(v.rect.widthM) : "");
  const [h, setH] = useState(v.rect ? br(v.rect.heightM) : "");
  const [crop, setCrop] = useState(v.rect?.crop ?? false);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const plan = useMemo(() => {
    const W = num(w);
    const H = num(h);
    if (corners.length !== 4 || !(W > 0) || !(H > 0)) return null;
    try {
      return planRectification(corners, W, H, v.photoSize[0], v.photoSize[1], crop);
    } catch {
      return null;
    }
  }, [corners, w, h, crop, v.photoSize]);

  async function rectify() {
    if (!plan) return;
    if (v.damages.length > 0 && !confirm("Refazer a vista apaga os danos já marcados nela. Continuar?")) return;
    setBusy(0);
    setError(null);
    const engine = new RectifyEngine();
    try {
      await engine.load(v.photo);
      const { sol, extent, size, ordered } = plan;
      const blob = await engine.render({ Hpi: sol.Hpi, lens: sol.lens, extent, mmPerPixel: size.mmPerPixel, width: size.width, height: size.height }, { quality: 0.9, onProgress: setBusy });
      await onDone({
        rect: { corners: ordered, widthM: num(w), heightM: num(h), crop, extent, mmPerPixel: size.mmPerPixel, size: [size.width, size.height], precisionMm: sol.precisionMm },
        rectified: blob,
        damages: [],
        detectedAt: null,
        engines: [],
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      engine.dispose();
      setBusy(null);
    }
  }

  return (
    <Stage canvas={<div className="absolute inset-0 grid place-items-center p-5">{url && <CornerPicker url={url} size={v.photoSize} corners={corners} onChange={setCorners} />}</div>}>
      <div>
        <h2 className="h-display text-[22px]">Marque um retângulo conhecido</h2>
        <p className="mt-2.5 text-[14.5px] leading-normal text-muted-foreground">Clique nos 4 cantos de algo retangular que você mediu na parede: uma porta, uma janela, a régua de escala ou a fachada inteira. Arraste os pontos para ajustar.</p>
        <div className="mt-3 flex items-center gap-2 text-[12.5px]">
          <span className={cx("rounded-md px-2.5 py-0.5 tabular-nums", corners.length === 4 ? "bg-foreground font-medium text-background" : "bg-muted")}>{corners.length}/4 cantos</span>
          {corners.length > 0 && (
            <button type="button" className="flex items-center gap-1 text-muted-foreground hover:text-foreground" onClick={() => setCorners([])}>
              <RotateCcw className="size-3.5" /> Recomeçar
            </button>
          )}
        </div>
      </div>
      <div className="grid gap-3 rounded-2xl border bg-card p-4">
        <p className="text-[15px] font-semibold">Medidas reais do retângulo</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Largura (m)">
            <Input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="1,20" />
          </Field>
          <Field label="Altura (m)">
            <Input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="2,10" />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={crop} onChange={(e) => setCrop(e.target.checked)} className="size-4 accent-brand" />
          Recortar só no retângulo
        </label>
        {plan && (
          <p className="text-[12px] text-muted-foreground tabular-nums">
            {fmt(plan.size.mmPerPixel, 1)} mm por pixel · precisão {fmtPrecision(plan.sol.precisionMm)}
          </p>
        )}
      </div>
      {error && <Notice>{error}</Notice>}
      <Button size="lg" variant="brand" disabled={!plan || busy !== null} onClick={() => void rectify()}>
        {busy !== null ? (
          <>
            <Loader2 className="animate-spin" /> Gerando… {Math.round(busy * 100)}%
          </>
        ) : (
          "Gerar vista em escala"
        )}
      </Button>
    </Stage>
  );
}

/* ───────────── busca automática (etapas 2 e 3) ───────────── */

function useDetect(v: Vista, url: string | null, update: (p: Partial<Vista>) => Promise<void>) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function detect() {
    if (!url || busy) return false;
    // os contornos feitos à mão ficam; só o que a busca trouxe é trocado
    const kept = v.damages.filter((d) => d.source === "ia_contorno");
    if (kept.length < v.damages.length && !confirm("Procurar de novo troca as sugestões anteriores, inclusive as já confirmadas. Os contornos que você fez continuam. Continuar?")) return false;
    setError(null);
    setBusy("Preparando");
    try {
      const out = await runDetection(url, setBusy);
      const damages: Damage[] = out.detections.map((d) => ({ id: uid(), code: d.code, kind: d.kind, points: d.points, confidence: d.confidence, detector: d.detector, reason: d.reason, status: "sugerido" as DamageStatus, source: "ia_deteccao" as const }));
      await update({ damages: [...kept, ...damages], detectedAt: Date.now(), engines: out.engines });
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(null);
    }
  }
  return { busy, error, detect };
}

/* ───────────── 2. vista em escala ───────────── */

function VistaStep({ v, update, onRedo, onDanos }: { v: Vista; update: (p: Partial<Vista>) => Promise<void>; onRedo: () => void; onDanos: () => void }) {
  const url = useObjectUrl(v.rectified);
  const canvas = useRef<CanvasHandle>(null);
  const { busy, error, detect } = useDetect(v, url, update);
  const r = v.rect!;
  const rows = [
    ["Tamanho", `${fmt(r.extent[2] - r.extent[0])} × ${fmt(r.extent[3] - r.extent[1])} m`],
    ["Escala", `${fmt(r.mmPerPixel, 1)} mm por pixel`],
    ["Precisão", fmtPrecision(r.precisionMm)],
    ["Imagem", `${r.size[0]} × ${r.size[1]} px`],
  ];

  return (
    <Stage
      canvas={
        <>
          {url && <VistaCanvas ref={canvas} url={url} size={r.size} />}
          <Tools canvas={canvas} />
        </>
      }
    >
      <div>
        <h2 className="h-display text-[22px]">A vista está em escala</h2>
        <p className="mt-2.5 text-[14.5px] leading-normal text-muted-foreground">Confira se as linhas da fachada ficaram retas. Se algo saiu torto, refaça as medidas.</p>
      </div>
      <div className="rounded-2xl border bg-card p-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
          {rows.map(([k, val]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right tabular-nums">{val}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="mt-3 flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-foreground" disabled={!!busy} onClick={onRedo}>
          <RotateCcw className="size-3.5" /> Refazer as medidas
        </button>
      </div>
      {error && <Notice>{error}</Notice>}
      <div className="grid gap-2">
        <Button size="lg" variant="brand" disabled={!!busy} onClick={() => void detect().then((ok) => ok && onDanos())}>
          {busy ? (
            <>
              <Loader2 className="animate-spin" /> {busy}…
            </>
          ) : (
            <>
              <ScanSearch /> Procurar danos com IA
            </>
          )}
        </Button>
        <Button variant="outline" size="lg" disabled={!!busy} onClick={onDanos}>
          <WandSparkles /> Contornar eu mesmo
        </Button>
        <p className="text-[13.5px] leading-snug text-muted-foreground">A IA procura fissuras, umidade, perda de reboco, sujidade e outros danos. Você confirma cada um no passo seguinte.</p>
      </div>
    </Stage>
  );
}

/* ───────────── 3. danos ───────────── */

function Shape({ d, unit, selected }: { d: Damage; unit: number; selected: boolean }) {
  const color = damageType(d.code).color;
  const sw = unit * 1.5;
  const pts = d.points.map((p) => p.join(",")).join(" ");
  const style = { opacity: d.status === "recusado" ? 0.15 : 1 };
  if (d.kind === "linha") return <polyline points={pts} fill="none" stroke={color} strokeWidth={selected ? sw * 2.5 : sw * 1.5} strokeLinecap="round" style={style} />;
  if (d.kind === "ponto") return <circle cx={d.points[0]![0]} cy={d.points[0]![1]} r={sw * 4} fill={color} style={style} />;
  return <polygon points={pts} fill={color} fillOpacity={selected ? 0.55 : 0.32} stroke={color} strokeWidth={selected ? sw * 2 : sw} strokeDasharray={d.status === "sugerido" ? `${sw * 4} ${sw * 3}` : undefined} style={style} />;
}

const SIZES: Record<number, string[]> = { 2: ["Menor", "Maior"], 3: ["Menor", "Médio", "Maior"] };
const CATEGORIES = [...new Set(AREA_TYPES.map((t) => t.category))];

function Danos({ v, update, onFinish }: { v: Vista; update: (p: Partial<Vista>) => Promise<void>; onFinish: () => void }) {
  const url = useObjectUrl(v.rectified);
  const canvas = useRef<CanvasHandle>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(v.detectedAt === null && !v.damages.length);
  const [subtract, setSubtract] = useState(false);
  const [code, setCode] = useState(AREA_TYPES.find((t) => t.code === "PRB")!.code);
  const visible = useCallback(() => canvas.current?.visible(), []);
  const ai = useContour(url, visible);
  const { busy, error, detect } = useDetect(v, url, update);
  const r = v.rect!;

  const setStatus = (ids: string[], status: DamageStatus) => void update({ damages: v.damages.map((d) => (ids.includes(d.id) ? { ...d, status } : d)) });
  const pending = v.damages.filter((d) => d.status === "sugerido").sort((a, b) => b.confidence - a.confidence);
  const accepted = v.damages.filter((d) => d.status === "aceito");
  const refused = v.damages.filter((d) => d.status === "recusado");
  const draft = ai.mask ? measure("area", ai.mask.points, r.mmPerPixel) : null;

  function start(next = code) {
    setCode(next);
    setSel(null);
    setDrawing(true);
  }
  function stop() {
    ai.clear();
    setSubtract(false);
    setDrawing(false);
  }
  async function save() {
    if (!ai.mask || ai.status) return;
    const points = ai.mask.points.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as [number, number]);
    const d: Damage = { id: uid(), code, kind: "area", points, confidence: Math.max(0, Math.min(1, ai.mask.score)), detector: "slimsam-77", status: "aceito", source: "ia_contorno" };
    ai.clear();
    setSubtract(false);
    // quem marcou à mão já olhou a vista: o projeto não pede mais a busca automática nela
    await update({ damages: [...v.damages, d], detectedAt: v.detectedAt ?? Date.now() });
  }
  function open(d: Damage) {
    stop();
    setSel(d.id);
    canvas.current?.focus(d.points);
  }

  // Enter salva e Esc sai do contorno, como no site
  const keys = useRef({ save, stop });
  useEffect(() => {
    keys.current = { save, stop };
  });
  useEffect(() => {
    if (!drawing) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") keys.current.stop();
      // num botão, Enter já aciona o próprio botão
      if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) void keys.current.save();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [drawing]);

  const row = (d: Damage, actions: ReactNode) => {
    const t = damageType(d.code);
    const m = measure(d.kind, d.points, r.mmPerPixel);
    return (
      <li key={d.id} className={cx("flex min-w-0 items-center gap-0.5 rounded-xl hover:bg-muted", sel === d.id && "bg-muted ring-1 ring-primary")}>
        <button type="button" onClick={() => open(d)} className="flex min-w-0 flex-1 items-start gap-2 px-1.5 py-1.5 text-left">
          <span className="mt-[3px] flex">
            <Swatch color={t.color} geometry={t.geometry} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-[14px] leading-5 font-medium" title={t.name}>
              {t.name}
            </span>
            <span className="block truncate text-[12.5px] leading-4 text-muted-foreground tabular-nums">
              {m.unit === "un" ? "1 un." : `${fmt(m.value)} ${m.unit}`} · {d.source === "ia_contorno" ? "contornado por você" : `${Math.round(d.confidence * 100)}% de confiança`}
            </span>
          </span>
        </button>
        {actions}
      </li>
    );
  };
  const act = (label: string, icon: ReactNode, onClick: () => void) => (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground [&_svg]:size-4">
      {icon}
    </button>
  );

  const pill = "rounded-md px-2.5 py-1 hover:bg-white/15 disabled:opacity-40";
  return (
    <Stage
      left={
        <aside className="thin-scroll hidden w-60 shrink-0 overflow-y-auto border-r bg-background xl:block">
          <div className="sticky top-0 z-10 border-b bg-background p-4">
            <p className="label">Biblioteca de danos</p>
            <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">Escolha o dano e clique nele na foto.</p>
          </div>
          {CATEGORIES.map((c) => (
            <div key={c} className="px-2 py-2">
              <p className="px-2 pb-1 text-[12.5px] font-semibold text-muted-foreground">{c}</p>
              {AREA_TYPES.filter((t) => t.category === c).map((t) => (
                <button key={t.code} type="button" disabled={!!busy} onClick={() => start(t.code)} className={cx("flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[14px] hover:bg-muted", drawing && code === t.code && "bg-primary font-semibold text-primary-foreground hover:bg-primary")}>
                  <Swatch color={t.color} geometry={t.geometry} />
                  <span className="line-clamp-2 min-w-0 flex-1 leading-tight" title={t.name}>
                    {t.name}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </aside>
      }
      canvas={
        <>
          {url && (
            <VistaCanvas ref={canvas} url={url} size={r.size} cross={drawing} onPoint={drawing && !busy ? (p, right) => ai.run([...ai.points, { p, add: !(subtract || right) }]) : undefined}>
              {(unit) => (
                <>
                  {v.damages.map((d) => (
                    <g key={d.id} onClick={() => !drawing && setSel(d.id)} className={drawing ? "" : "cursor-pointer"}>
                      <Shape d={d} unit={unit} selected={sel === d.id} />
                    </g>
                  ))}
                  {ai.mask && <polygon points={ai.mask.points.map((p) => p.join(",")).join(" ")} fill={damageType(code).color} fillOpacity={0.45} stroke="white" strokeWidth={unit * 2} strokeLinejoin="round" />}
                  {ai.points.map((q, i) => (
                    <circle key={i} cx={q.p[0]} cy={q.p[1]} r={unit * 6} fill={q.add ? "#ff4400" : "#201515"} stroke="white" strokeWidth={unit * 2} />
                  ))}
                </>
              )}
            </VistaCanvas>
          )}
          <Tools canvas={canvas}>
            <span className="mx-0.5 h-6 w-px bg-border" />
            <ToolBtn aria-label="Mover e selecionar" active={!drawing} onClick={stop}>
              <Hand />
            </ToolBtn>
            <ToolBtn aria-label="Contornar dano" active={drawing} disabled={!!busy} onClick={() => (drawing ? stop() : start())}>
              <WandSparkles />
            </ToolBtn>
            <ToolBtn aria-label="Procurar danos com IA" disabled={!!busy} onClick={() => (stop(), void detect())}>
              {busy ? <Loader2 className="animate-spin" /> : <ScanSearch />}
            </ToolBtn>
          </Tools>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center gap-2">
            {drawing && ai.points.length > 0 && (
              <div data-contorno className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-3xl bg-[#201515] p-1.5 text-[13.5px] font-medium text-white">
                {ai.masks.length > 1 && (
                  <div className="flex rounded-xl bg-white/10 p-0.5" role="radiogroup" aria-label="Tamanho do contorno">
                    {ai.masks.map((_, i) => (
                      <button key={i} type="button" role="radio" aria-checked={ai.index === i} onClick={() => ai.setIndex(i)} className={cx("rounded-md px-2.5 py-1", ai.index === i ? "bg-white font-medium text-black" : "hover:bg-white/15")}>
                        {SIZES[ai.masks.length]?.[i] ?? i + 1}
                      </button>
                    ))}
                  </div>
                )}
                <button type="button" aria-pressed={subtract} onClick={() => setSubtract(!subtract)} className={cx(pill, subtract && "bg-white text-black hover:bg-white")}>
                  Tirar trecho
                </button>
                <button type="button" onClick={() => ai.run(ai.points.slice(0, -1))} className={cx(pill, "flex items-center gap-1")}>
                  <Undo2 className="size-3.5" /> Desfazer
                </button>
                <select aria-label="Tipo de dano" value={code} onChange={(e) => setCode(e.target.value)} className="h-7 max-w-48 rounded-md bg-white/10 px-2.5 outline-none [&_option]:bg-canvas">
                  {AREA_TYPES.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <button type="button" onClick={() => void save()} disabled={!ai.mask || !!ai.status} className="rounded-md bg-[#decbd9] px-3.5 py-1 font-semibold text-[#201515] tabular-nums hover:bg-white disabled:opacity-40">
                  Salvar dano{draft ? ` (${fmt(draft.value)} m²)` : ""}
                </button>
              </div>
            )}
            {ai.message ? (
              <p data-erro role="alert" className="rounded-2xl bg-destructive px-3 py-1.5 text-center text-[12.5px] text-white">
                {ai.message}
              </p>
            ) : (
              <Hint>
                {busy || ai.status ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="size-3.5 animate-spin" /> {busy ?? ai.status}…
                  </span>
                ) : drawing ? (
                  ai.mask ? (
                    "Faltou um pedaço? Clique nele. Pegou demais? Use “Tirar trecho”."
                  ) : (
                    "Aproxime com a roda do mouse e clique no meio do dano: a IA faz o contorno."
                  )
                ) : pending.length ? (
                  "Tracejado = sugestão da IA. Clique nela na lista para ver de perto."
                ) : (
                  "Roda do mouse aproxima · arraste para mover"
                )}
              </Hint>
            )}
          </div>
        </>
      }
    >
      <div data-danos inert={!!busy} className={cx("grid gap-5", busy && "opacity-60")}>
        {pending.length > 0 && (
          <div className="rounded-2xl border bg-card p-4">
            <p className="text-[17px] font-semibold tracking-[-0.02em]">
              {pending.length} {pending.length === 1 ? "sugestão para revisar" : "sugestões para revisar"}
            </p>
            <p className="mt-1 text-[13.5px] leading-snug text-muted-foreground">Confirme o que é dano e descarte o resto. No laudo só entra o que você confirmar.</p>
            <ul className="-mx-1.5 mt-2 grid grid-cols-1 gap-0.5">
              {pending.map((d) =>
                row(
                  d,
                  <>
                    {act("Confirmar", <Check />, () => setStatus([d.id], "aceito"))}
                    {act("Descartar", <X />, () => setStatus([d.id], "recusado"))}
                  </>,
                ),
              )}
            </ul>
            {pending.length > 1 && (
              <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => setStatus(pending.map((d) => d.id), "aceito")}>
                Aceitar todas
              </Button>
            )}
          </div>
        )}
        <section className="min-w-0">
          <p className="label mb-1">Danos confirmados ({accepted.length})</p>
          {accepted.length === 0 && <p className="text-[13px] leading-snug text-muted-foreground">{pending.length ? "Nenhum ainda." : v.detectedAt === null ? "Clique num dano da foto para contornar, ou deixe a IA procurar." : "Nenhum dano nesta vista."}</p>}
          <ul className="-mx-1.5 grid grid-cols-1 gap-0.5">
            {accepted.map((d) =>
              row(
                d,
                d.source === "ia_contorno"
                  ? act("Apagar", <Trash2 />, () => {
                      if (confirm("Apagar este contorno?")) void update({ damages: v.damages.filter((x) => x.id !== d.id) });
                    })
                  : act("Descartar", <X />, () => setStatus([d.id], "recusado")),
              ),
            )}
          </ul>
        </section>
        {refused.length > 0 && (
          <details>
            <summary className="label cursor-pointer">Descartados ({refused.length})</summary>
            <ul className="-mx-1.5 mt-1 grid grid-cols-1 gap-0.5 opacity-60">{refused.map((d) => row(d, act("Confirmar", <Check />, () => setStatus([d.id], "aceito"))))}</ul>
          </details>
        )}
      </div>
      {error && <Notice>{error}</Notice>}
      <div className="mt-auto grid gap-2 border-t pt-4 empty:hidden">
        {pending.length === 0 && accepted.length > 0 ? (
          <Button size="lg" variant="brand" onClick={onFinish}>
            <Check /> Tudo revisado: voltar ao projeto
          </Button>
        ) : (
          v.detectedAt === null && (
            <Button size="lg" variant="brand" disabled={!!busy} onClick={() => (stop(), void detect())}>
              <ScanSearch /> Procurar danos com IA
            </Button>
          )
        )}
        {!drawing && (
          <Button variant="outline" disabled={!!busy} onClick={() => start()}>
            <WandSparkles /> Contornar dano
          </Button>
        )}
      </div>
    </Stage>
  );
}
