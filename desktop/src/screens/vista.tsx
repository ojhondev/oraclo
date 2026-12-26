import { Check, Loader2, PenTool, RotateCcw, Ruler, Sparkles, Trash2, Undo2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RectifyEngine } from "@/lib/rectify-client";
import { runDetection } from "@/lib/detect/client";
import { fmtPrecision, type Pt } from "@/lib/rectify";
import type { Route } from "../App";
import { CornerPicker } from "../components/corner-picker";
import { Header } from "../components/header";
import { VistaCanvas, type CanvasHandle } from "../components/vista-canvas";
import { AREA_TYPES, damageType, fmt, measure } from "../lib/damages";
import { planRectification } from "../lib/rect";
import { getProject, saveProject } from "../lib/store";
import { useContour } from "../lib/use-contour";
import { useObjectUrl } from "../lib/use-object-url";
import { uid, type Damage, type DamageStatus, type Project, type Vista } from "../lib/types";

type Step = "medidas" | "vista" | "danos";
const STEPS: { id: Step; label: string }[] = [
  { id: "medidas", label: "1. Medidas" },
  { id: "vista", label: "2. Vista retificada" },
  { id: "danos", label: "3. Danos" },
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
    const next = await saveProject({ ...p, vistas: p.vistas.map((x) => (x.id === vistaId ? { ...x, ...patch } : x)) });
    setP(next);
  }

  if (!p || !v || !step) return null;
  const enabled = (s: Step) => s === "medidas" || (s === "vista" && !!v.rect) || (s === "danos" && !!v.rect);

  return (
    <div className="min-h-full">
      <Header back={{ label: p.name, onClick: () => go({ screen: "project", id: p.id }) }} title={v.name} />
      <nav className="flex gap-1 overflow-x-auto border-b border-border px-4 sm:px-6">
        {STEPS.map((s) => (
          <button
            key={s.id}
            disabled={!enabled(s.id)}
            onClick={() => setStep(s.id)}
            className={`border-b-2 px-3 py-2.5 text-[14px] whitespace-nowrap disabled:opacity-40 ${step === s.id ? "border-brand text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {s.label}
          </button>
        ))}
      </nav>
      {step === "medidas" && <Medidas v={v} onDone={async (patch) => (await update(patch), setStep("vista"))} />}
      {step === "vista" && <VistaStep v={v} onRedo={() => setStep("medidas")} onManual={() => setStep("danos")} onDetected={async (patch) => (await update(patch), setStep("danos"))} />}
      {step === "danos" && <Danos v={v} update={update} onFinish={() => go({ screen: "project", id: p.id })} onRedetect={() => setStep("vista")} />}
    </div>
  );
}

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
    <main className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-10">
      <div className="min-w-0">{url && <CornerPicker url={url} size={v.photoSize} corners={corners} onChange={setCorners} />}</div>
      <aside className="grid content-start gap-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="flex items-center gap-2 text-[15px] font-medium">
            <Ruler className="size-4 text-brand" /> Marque um retângulo conhecido
          </p>
          <p className="mt-2 text-[14px] text-muted-foreground">
            Clique nos 4 cantos de algo retangular de medida conhecida na parede: uma porta, uma janela, a régua de escala ou a fachada inteira. Arraste os pontos para ajustar.
          </p>
          <p className="mt-3 text-[13px] text-muted-foreground">{corners.length}/4 cantos marcados</p>
          {corners.length > 0 && (
            <button className="mt-2 text-[13px] text-brand hover:underline" onClick={() => setCorners([])}>
              Recomeçar os cantos
            </button>
          )}
        </div>
        <div className="grid gap-3 rounded-2xl border border-border bg-card p-5">
          <p className="text-[15px] font-medium">Medidas reais desse retângulo</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-[13px] text-muted-foreground">
              Largura (m)
              <input className="field" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="1,20" />
            </label>
            <label className="grid gap-1 text-[13px] text-muted-foreground">
              Altura (m)
              <input className="field" inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="2,10" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={crop} onChange={(e) => setCrop(e.target.checked)} className="accent-[#db7857]" />
            Recortar só no retângulo
          </label>
          {plan && (
            <p className="text-[13px] text-muted-foreground">
              Saída {plan.size.width} × {plan.size.height} px · {fmt(plan.size.mmPerPixel, 1)} mm/px · precisão {fmtPrecision(plan.sol.precisionMm)}
            </p>
          )}
          {error && <p className="text-[13px] text-destructive">{error}</p>}
          <button className="btn-brand" disabled={!plan || busy !== null} onClick={() => void rectify()}>
            {busy !== null ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Retificando {Math.round(busy * 100)}%
              </>
            ) : (
              "Gerar vista retificada"
            )}
          </button>
        </div>
      </aside>
    </main>
  );
}

/* ───────────── 2. vista ───────────── */

function VistaStep({ v, onRedo, onManual, onDetected }: { v: Vista; onRedo: () => void; onManual: () => void; onDetected: (patch: Partial<Vista>) => Promise<void> }) {
  const url = useObjectUrl(v.rectified);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const r = v.rect!;

  async function detect() {
    if (!url) return;
    // os contornos feitos à mão ficam; só o que a busca trouxe é trocado
    const kept = v.damages.filter((d) => d.source === "ia_contorno");
    if (kept.length < v.damages.length && !confirm("Procurar de novo troca as sugestões anteriores, inclusive as já confirmadas. Os contornos que você fez continuam. Continuar?")) return;
    setError(null);
    setBusy("Preparando");
    try {
      const out = await runDetection(url, setBusy);
      const damages: Damage[] = out.detections.map((d) => ({ id: uid(), code: d.code, kind: d.kind, points: d.points, confidence: d.confidence, detector: d.detector, reason: d.reason, status: "sugerido" as DamageStatus, source: "ia_deteccao" as const }));
      await onDetected({ damages: [...kept, ...damages], detectedAt: Date.now(), engines: out.engines });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-10">
      <div className="min-w-0">{url && <img src={url} alt="Vista retificada" className="block max-h-[calc(100svh-15rem)] max-w-full rounded-xl bg-canvas" />}</div>
      <aside className="grid content-start gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 text-[14px]">
          <p className="text-[15px] font-medium">Vista em escala</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-muted-foreground">
            <dt>Área</dt>
            <dd className="text-foreground">
              {fmt(r.extent[2] - r.extent[0])} × {fmt(r.extent[3] - r.extent[1])} m
            </dd>
            <dt>Imagem</dt>
            <dd className="text-foreground">
              {r.size[0]} × {r.size[1]} px
            </dd>
            <dt>Escala</dt>
            <dd className="text-foreground">{fmt(r.mmPerPixel, 1)} mm por pixel</dd>
            <dt>Precisão</dt>
            <dd className="text-foreground">{fmtPrecision(r.precisionMm)}</dd>
          </dl>
          <button className="mt-4 flex items-center gap-1.5 text-[13px] text-brand hover:underline" onClick={onRedo}>
            <RotateCcw className="size-3.5" /> Refazer as medidas
          </button>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-[14px] text-muted-foreground">A IA procura fissuras, umidade, perda de reboco, sujidade e outros danos. Você confirma cada sugestão no passo seguinte.</p>
          {error && <p className="mt-2 text-[13px] text-destructive">{error}</p>}
          <button className="btn-brand mt-4 w-full" disabled={!!busy} onClick={() => void detect()}>
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" /> {busy}
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> Procurar danos com IA
              </>
            )}
          </button>
          <button className="btn-ghost mt-2 w-full" disabled={!!busy} onClick={onManual}>
            <PenTool className="size-4" /> Contornar eu mesmo
          </button>
        </div>
      </aside>
    </main>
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

function Danos({ v, update, onFinish, onRedetect }: { v: Vista; update: (p: Partial<Vista>) => Promise<void>; onFinish: () => void; onRedetect: () => void }) {
  const url = useObjectUrl(v.rectified);
  const canvas = useRef<CanvasHandle>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(v.detectedAt === null && !v.damages.length);
  const [subtract, setSubtract] = useState(false);
  const [code, setCode] = useState(AREA_TYPES.find((t) => t.code === "PRB")!.code);
  const visible = useCallback(() => canvas.current?.visible(), []);
  const ai = useContour(url, visible);
  const r = v.rect!;

  const setStatus = (ids: string[], status: DamageStatus) => update({ damages: v.damages.map((d) => (ids.includes(d.id) ? { ...d, status } : d)) });
  const pending = v.damages.filter((d) => d.status === "sugerido");
  const sorted = [...v.damages].sort((a, b) => (a.status === "recusado" ? 1 : 0) - (b.status === "recusado" ? 1 : 0) || b.confidence - a.confidence);
  const draft = ai.mask ? measure("area", ai.mask.points, r.mmPerPixel) : null;

  async function save() {
    if (!ai.mask) return;
    const points = ai.mask.points.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as [number, number]);
    const d: Damage = { id: uid(), code, kind: "area", points, confidence: Math.max(0, Math.min(1, ai.mask.score)), detector: "slimsam-77", status: "aceito", source: "ia_contorno" };
    ai.clear();
    setSubtract(false);
    setSel(d.id);
    // quem marcou à mão já olhou a vista: o projeto não pede mais a busca automática nela
    await update({ damages: [...v.damages, d], detectedAt: v.detectedAt ?? Date.now() });
  }

  function stop() {
    ai.clear();
    setSubtract(false);
    setDrawing(false);
  }

  return (
    <main className="grid gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-10">
      <div className="min-w-0">
        {url && (
          <VistaCanvas ref={canvas} url={url} size={r.size} cross={drawing} onPoint={drawing ? (p, right) => ai.run([...ai.points, { p, add: !(subtract || right) }]) : undefined}>
            {(unit) => (
              <>
                {v.damages.map((d) => (
                  <g key={d.id} onClick={() => !drawing && setSel(d.id)} className={drawing ? "" : "cursor-pointer"}>
                    <Shape d={d} unit={unit} selected={sel === d.id} />
                  </g>
                ))}
                {ai.mask && <polygon points={ai.mask.points.map((p) => p.join(",")).join(" ")} fill={damageType(code).color} fillOpacity={0.45} stroke="white" strokeWidth={unit * 2} strokeLinejoin="round" />}
                {ai.points.map((q, i) => (
                  <circle key={i} cx={q.p[0]} cy={q.p[1]} r={unit * 6} fill={q.add ? "#db7857" : "#141413"} stroke="white" strokeWidth={unit * 2} />
                ))}
              </>
            )}
          </VistaCanvas>
        )}
      </div>
      <aside className="grid content-start gap-4">
        {drawing ? (
          <div className="grid gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <p className="flex flex-1 items-center gap-2 text-[15px] font-medium">
                <PenTool className="size-4 text-brand" /> Contornar dano
              </p>
              <button className="rounded-full p-1.5 text-muted-foreground hover:bg-muted" title="Fechar o contorno" onClick={stop}>
                <X className="size-4" />
              </button>
            </div>
            <p className="text-[14px] text-muted-foreground">
              {ai.mask ? "Faltou um pedaço? Clique nele. Pegou demais? Use “Tirar trecho”." : "Aproxime com a rodinha do mouse e clique no meio do dano. A IA faz o contorno."}
            </p>
            {ai.status && (
              <p className="flex items-center gap-2 text-[14px]">
                <Loader2 className="size-4 animate-spin text-brand" /> {ai.status}…
              </p>
            )}
            {ai.message && <p className="text-[14px] text-destructive">{ai.message}</p>}
            {ai.points.length > 0 && (
              <div className="flex gap-2">
                <button className={`btn flex-1 border py-1.5 ${subtract ? "border-brand bg-brand-soft text-brand" : "border-border hover:bg-muted"}`} aria-pressed={subtract} onClick={() => setSubtract(!subtract)}>
                  Tirar trecho
                </button>
                <button className="btn-ghost flex-1 py-1.5" onClick={() => ai.run(ai.points.slice(0, -1))}>
                  <Undo2 className="size-4" /> Desfazer
                </button>
              </div>
            )}
            {ai.masks.length > 1 && (
              <div className="grid gap-1.5">
                <span className="text-[13px] text-muted-foreground">Tamanho do contorno</span>
                <div className="flex rounded-full bg-muted p-1">
                  {ai.masks.map((_, i) => (
                    <button key={i} onClick={() => ai.setIndex(i)} className={`flex-1 rounded-full py-1 text-[13px] ${ai.index === i ? "bg-foreground text-background" : "text-muted-foreground"}`}>
                      {SIZES[ai.masks.length]?.[i] ?? i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {ai.mask && (
              <>
                <label className="grid gap-1.5 text-[13px] text-muted-foreground">
                  Tipo de dano
                  <select className="field" value={code} onChange={(e) => setCode(e.target.value)}>
                    {AREA_TYPES.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn-brand" disabled={!!ai.status} onClick={() => void save()}>
                  <Check className="size-4" /> Salvar dano{draft ? ` (${fmt(draft.value)} m²)` : ""}
                </button>
              </>
            )}
          </div>
        ) : (
          <button className="btn-ghost" onClick={() => (setSel(null), setDrawing(true))}>
            <PenTool className="size-4" /> Contornar dano
          </button>
        )}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-4">
          <p className="min-w-0 flex-1 text-[14px]">
            {pending.length
              ? `${pending.length} ${pending.length === 1 ? "sugestão para revisar" : "sugestões para revisar"}`
              : v.damages.length
                ? "Tudo revisado"
                : v.detectedAt === null
                  ? "Nenhum dano marcado ainda"
                  : "A IA não encontrou danos nesta vista"}
          </p>
          {pending.length > 0 ? (
            <button className="btn-brand py-1.5" onClick={() => void setStatus(pending.map((d) => d.id), "aceito")}>
              <Check className="size-4" /> Aceitar todas
            </button>
          ) : (
            <button className="btn-primary py-1.5" onClick={onFinish}>
              Voltar ao projeto
            </button>
          )}
        </div>
        <ul data-danos className="grid max-h-[calc(100svh-17rem)] gap-2 overflow-y-auto pr-1">
          {sorted.map((d) => {
            const m = measure(d.kind, d.points, r.mmPerPixel);
            const type = damageType(d.code);
            const mine = d.source === "ia_contorno";
            return (
              <li
                key={d.id}
                onClick={() => setSel(d.id)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${sel === d.id ? "border-brand" : "border-border"} ${d.status === "recusado" ? "opacity-50" : ""} bg-card`}
              >
                <span className="size-3.5 shrink-0 rounded-sm" style={{ background: type.color }} />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-[14px]">{type.name}</span>
                  <span className="truncate text-[12px] text-muted-foreground">
                    {m.unit === "un" ? "1 un" : `${fmt(m.value)} ${m.unit}`} · {mine ? "contornado por você" : `${Math.round(d.confidence * 100)}% de confiança`}
                  </span>
                </span>
                {mine ? (
                  <button
                    title="Apagar"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Apagar este contorno?")) void update({ damages: v.damages.filter((x) => x.id !== d.id) });
                    }}
                    className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : (
                  <>
                    <button
                      title="Confirmar"
                      onClick={(e) => (e.stopPropagation(), void setStatus([d.id], "aceito"))}
                      className={`rounded-full p-1.5 ${d.status === "aceito" ? "bg-brand text-white" : "text-muted-foreground hover:bg-muted"}`}
                    >
                      <Check className="size-4" />
                    </button>
                    <button
                      title="Descartar"
                      onClick={(e) => (e.stopPropagation(), void setStatus([d.id], "recusado"))}
                      className={`rounded-full p-1.5 ${d.status === "recusado" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}
                    >
                      <X className="size-4" />
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <button className="justify-self-start text-[13px] text-brand hover:underline" onClick={onRedetect}>
          {v.detectedAt === null ? "Procurar danos com IA" : "Procurar danos de novo"}
        </button>
      </aside>
    </main>
  );
}
