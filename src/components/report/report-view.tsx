"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Box, ChevronLeft, ChevronRight, Download, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand";
import { fmtArea, fmtLength } from "@/lib/geometry";
import { fmtBytes, fmtDate } from "@/lib/format";
import { severities } from "@/lib/labels";
import { fmtMoney } from "@/lib/pricing";
import { accentText, conservationOf, cropOf, inkOn } from "@/lib/laudo-doc";
import { paragraphs } from "@/lib/laudo-text";
import type { ReportDamage, ReportData, ReportView as ReportViewData } from "@/lib/report";
import { cn } from "@/lib/utils";
import { CompareSlider } from "./compare-slider";
import { DamageMap, DamageShapes } from "./damage-map";

const ModelStage = dynamic(() => import("./model-stage"), { ssr: false });

const LEVELS = [
  { level: 1, name: "Imediata", gut: "64 ou mais", color: "#ff4400" },
  { level: 2, name: "Curto prazo", gut: "27 a 63", color: "#f2b81d" },
  { level: 3, name: "Médio prazo", gut: "12 a 26", color: "#5aa9e6" },
  { level: 4, name: "Monitorar", gut: "Menos de 12", color: "#9aa8ae" },
];
const levelOf = (l: number) => LEVELS.find((x) => x.level === l) ?? LEVELS[3]!;
const quantity = (d: ReportDamage) => (d.areaM2 != null ? fmtArea(d.areaM2) : d.lengthM != null ? fmtLength(d.lengthM) : null);
const pad = "px-5 sm:px-8 lg:px-12";

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 max-w-[70ch] sm:mb-8">
      <h2 className="h-display text-[26px] leading-[1.15] sm:text-[34px]">{title}</h2>
      {children && <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  );
}

/** Ficha de um dano: o que é, quanto mede, por que aconteceu e o que fazer. */
function DamageCard({ d, onClose, onStep }: { d: ReportDamage; onClose: () => void; onStep?: (n: 1 | -1) => void }) {
  const lv = levelOf(d.level);
  const q = quantity(d);
  return (
    <article aria-live="polite" className="rounded-2xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="mt-1.5 size-3.5 shrink-0 rounded-sm" style={{ background: d.color }} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[18px] leading-snug font-semibold">{d.name}</h3>
          <p className="text-[14px] text-muted-foreground">{[d.tag, d.area].filter(Boolean).join(" · ")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar" className="-mt-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-md hover:bg-muted">
          <X className="size-4" />
        </button>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t pt-4 text-[15px]">
        <div>
          <dt className="text-[13px] text-muted-foreground">Prioridade</dt>
          <dd className="flex items-center gap-2 font-medium">
            <span className="size-2.5 rounded-full" style={{ background: lv.color }} /> {lv.name}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">Gravidade</dt>
          <dd className="font-medium">{severities[d.severity]}</dd>
        </div>
        {q && (
          <div>
            <dt className="text-[13px] text-muted-foreground">Tamanho</dt>
            <dd className="font-medium tabular-nums">{q}</dd>
          </div>
        )}
        {d.costCents != null && (
          <div>
            <dt className="text-[13px] text-muted-foreground">Custo estimado</dt>
            <dd className="font-medium tabular-nums">{fmtMoney(d.costCents)}</dd>
          </div>
        )}
      </dl>
      {d.cause && (
        <p className="mt-4 text-[15px] leading-relaxed">
          <span className="block text-[13px] text-muted-foreground">Causa provável</span>
          {d.cause}
        </p>
      )}
      {d.recommendation && (
        <p className="mt-4 text-[15px] leading-relaxed">
          <span className="block text-[13px] text-muted-foreground">Recomendação</span>
          {d.recommendation}
        </p>
      )}
      {onStep && (
        <div className="mt-5 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => onStep(-1)}>
            <ChevronLeft /> Anterior
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => onStep(1)}>
            Próximo <ChevronRight />
          </Button>
        </div>
      )}
    </article>
  );
}

/** Cabeçalho de seção numerada, a mesma numeração do PDF. */
function Sec({ s, children, intro, tint }: { s: { id: string; n: number; title: string }; children: React.ReactNode; intro?: React.ReactNode; tint?: boolean }) {
  return (
    <section id={s.id} className={cn("border-t py-10 lg:py-14", pad, tint && "bg-column")}>
      <div className="mb-6 max-w-[76ch] sm:mb-8">
        <h2 className="h-display flex gap-3 text-[26px] leading-[1.15] sm:text-[32px]">
          <span className="shrink-0 tabular-nums" style={{ color: "var(--office-text)" }}>{s.n}.</span>
          {s.title}
        </h2>
        {intro && <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

function Prose({ p, className }: { p: string[]; className?: string }) {
  return (
    <div className={cn("grid max-w-[76ch] gap-3 text-[16px] leading-relaxed", className)}>
      {p.map((x, i) => (
        <p key={i}>{x}</p>
      ))}
    </div>
  );
}

/** Subitem de seção: título e texto ou lista. Vazio não aparece. */
function Block({ title, p, list }: { title: string; p?: string[]; list?: string[] }) {
  if (!p?.length && !list?.length) return null;
  return (
    <div>
      <h3 className="mb-2 text-[18px] font-semibold">{title}</h3>
      {!!p?.length && <Prose p={p} />}
      {!!list?.length && (
        <ul className="grid max-w-[76ch] list-disc gap-1.5 pl-5 text-[16px] leading-relaxed">
          {list.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Quadro de dados: rótulo e valor em linhas, como a folha de rosto de um laudo. */
function Facts({ rows, className }: { rows: [string, React.ReactNode][]; className?: string }) {
  return (
    <dl className={cn("grid border-t sm:grid-cols-2 sm:gap-x-10", className)}>
      {rows
        .filter(([, v]) => !!v)
        .map(([k, v]) => (
          <div key={k} className="min-w-0 border-b py-3">
            <dt className="text-[13px] text-muted-foreground">{k}</dt>
            <dd className="mt-0.5 text-[16px] font-medium break-words">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

/** Foto do dano recortada da vista em escala, com a marca por cima. */
function Crop({ d, view }: { d: ReportDamage; view: ReportViewData }) {
  const c = cropOf(d.points, view.width, view.height);
  return (
    <svg viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`} role="img" aria-label={`Foto do dano ${d.tag}: ${d.name}`} className="block aspect-[4/3] w-full bg-canvas">
      <image href={view.url} width={view.width} height={view.height} />
      <DamageShapes damages={[d]} unit={c.w / 420} outline />
    </svg>
  );
}

/** Registro individual do dano: foto, localização, medidas, matriz GUT, causa, recomendação e prazo. */
function Record({ d, view, deadline, onMap }: { d: ReportDamage; view: ReportViewData; deadline: string; onMap: () => void }) {
  const lv = levelOf(d.level);
  const q = quantity(d);
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card">
      <Crop d={d} view={view} />
      <div className="flex items-baseline gap-3 border-t-4 px-5 pt-4" style={{ borderColor: lv.color }}>
        <h3 className="min-w-0 flex-1 text-[18px] leading-snug font-semibold">{d.name}</h3>
        <span className="shrink-0 text-[14px] font-semibold tabular-nums">{d.tag}</span>
      </div>
      <dl className="mx-5 mt-3 grid grid-cols-2 gap-x-5 text-[15px] [&_dd]:font-medium [&_dt]:text-[13px] [&_dt]:text-muted-foreground [&>div]:border-t [&>div]:py-2.5">
        <div><dt>Local</dt><dd>{d.area && d.area !== view.name ? `${d.area}, ${view.name}` : view.name}</dd></div>
        <div><dt>Tamanho</dt><dd className="tabular-nums">{q ?? "Ponto isolado"}</dd></div>
        <div><dt>Gravidade</dt><dd>{severities[d.severity]}</dd></div>
        <div><dt>Prazo</dt><dd>{deadline}</dd></div>
        <div className="col-span-2">
          <dt>Matriz GUT</dt>
          <dd className="tabular-nums">{d.gut / (d.urgency * d.trend)} × {d.urgency} × {d.trend} = {d.gut}, prioridade {d.level}</dd>
        </div>
        {d.costCents != null && <div className="col-span-2"><dt>Custo estimado</dt><dd className="tabular-nums">{fmtMoney(d.costCents)}</dd></div>}
        <div className="col-span-2"><dt>Causa provável</dt><dd className="!font-normal">{d.cause ?? "Não determinada nesta vistoria"}</dd></div>
        {d.recommendation && <div className="col-span-2"><dt>Recomendação</dt><dd className="!font-normal">{d.recommendation}</dd></div>}
      </dl>
      <button type="button" onClick={onMap} className="mt-auto flex min-h-12 items-center gap-2 border-t px-5 text-left text-[15px] font-medium hover:bg-muted">
        <MapPin className="size-4" /> Ver no mapa
      </button>
    </article>
  );
}

const th = "py-2.5 pr-5 text-left text-[13px] font-medium text-muted-foreground";
const FIRST = 6;

/** Laudo interativo que o cliente do escritório abre pelo link. Marca, cor e textos são do escritório; o HubScan só assina o rodapé. */
export function ReportView({ data, pdfHref }: { data: ReportData; pdfHref: string }) {
  const { office, project, client, doc, kpis, views, damages, models, compare, budget } = data;
  const [viewId, setViewId] = useState(views[0]?.id ?? null);
  const [selected, setSelected] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [modelId, setModelId] = useState(models[0]?.id ?? null);
  const [open3d, setOpen3d] = useState(false);
  const [all, setAll] = useState(false);
  const [section, setSection] = useState(data.sections[0]!.id);

  const view = views.find((v) => v.id === viewId) ?? null;
  const viewOf = useMemo(() => new Map(views.map((v) => [v.id, v])), [views]);
  const byTag = useMemo(() => new Map(damages.map((d) => [d.tag, d])), [damages]);
  const inView = useMemo(() => damages.filter((d) => d.viewId === viewId), [damages, viewId]);
  const shown = useMemo(() => (level ? inView.filter((d) => d.level === level) : inView), [inView, level]);
  const current = damages.find((d) => d.id === selected) ?? null;
  const model = models.find((m) => m.id === modelId) ?? null;
  const hero = views[0];
  const heroDamages = useMemo(() => damages.filter((d) => d.viewId === hero?.id), [damages, hero?.id]);
  const conservation = conservationOf(doc.conservation);
  const sec = (id: string) => data.sections.find((s) => s.id === id);
  const deadline = (l: number) => doc.deadlines[l - 1] ?? levelOf(l).name;

  // o 3D e o antes e depois só existem aqui: entram no índice sem número, para a numeração bater com a do PDF
  const nav: { id: string; label: string; n?: number }[] = [];
  const after = views.length ? "mapa" : "diagnostico";
  for (const s of data.sections) {
    nav.push({ id: s.id, label: s.title, n: s.n });
    if (s.id !== after) continue;
    if (models.length) nav.push({ id: "modelo", label: "Modelo 3D" });
    if (compare) nav.push({ id: "evolucao", label: "Antes e depois" });
  }
  const navKey = nav.map((n) => n.id).join();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSection(e.target.id)), { rootMargin: "-25% 0px -70% 0px" });
    navKey.split(",").forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [navKey]);
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = tabs.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2 });
  }, [section]);

  /** Mostra um dano no mapa, venha de onde vier o toque. */
  const show = (id: string, scroll = false) => {
    const d = damages.find((x) => x.id === id);
    if (!d) return;
    setViewId(d.viewId);
    if (level && d.level !== level) setLevel(null);
    setSelected(id);
    if (scroll) document.getElementById("mapa")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const step = (n: 1 | -1) => {
    const i = shown.findIndex((d) => d.id === selected);
    const next = shown[(i + n + shown.length) % shown.length];
    if (next) setSelected(next.id);
  };

  const place = [project.address, project.place].filter(Boolean).join(", ");
  const number = doc.number && `${doc.number}${doc.revision ? ` · Rev. ${doc.revision}` : ""}`;
  const signer = [data.signer.name, data.signer.registry].filter(Boolean).join(", ");
  const facts = [
    { label: kpis.damages === 1 ? "dano registrado" : "danos registrados", value: String(kpis.damages) },
    { label: kpis.urgent === 1 ? "de prioridade 1" : "de prioridade 1", value: String(kpis.urgent) },
    ...(kpis.areaM2 > 0 ? [{ label: "de área afetada", value: fmtArea(kpis.areaM2) }] : []),
    ...(kpis.lengthM > 0 ? [{ label: "de fissuras e linhas", value: fmtLength(kpis.lengthM) }] : []),
    ...(kpis.totalCents != null ? [{ label: "de custo estimado", value: fmtMoney(kpis.totalCents) }] : []),
  ];
  const chip = (on: boolean) => cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-[14px] font-medium lg:h-9", on ? "border-foreground bg-muted" : "border-input bg-background hover:bg-muted");
  const pdf = (label: React.ReactNode, className?: string) =>
    data.pdf && (
      <a href={pdfHref} target="_blank" rel="noreferrer" className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-[15px] font-semibold hover:opacity-90", className)} style={{ background: "var(--office)", color: "var(--office-ink)" }}>
        <Download className="size-4" /> {label}
      </a>
    );

  const S = {
    identificacao: sec("identificacao")!, objeto: sec("objeto"), vistoria: sec("vistoria")!, diagnostico: sec("diagnostico")!, mapa: sec("mapa"), fichas: sec("fichas"),
    plano: sec("plano"), custos: sec("custos"), manutencao: sec("manutencao"), conclusao: sec("conclusao"), ressalvas: sec("ressalvas"), responsavel: sec("responsavel")!,
  };

  return (
    <div className="light-doc min-h-dvh bg-background text-foreground" style={{ "--office": office.accent, "--office-ink": inkOn(office.accent), "--office-text": accentText(office.accent) } as React.CSSProperties}>
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className={cn("flex h-16 items-center gap-5", pad)}>
          <a href="#capa" className="flex min-h-11 min-w-0 items-center gap-3">
            {office.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={office.logoUrl} alt={office.name} className="h-9 w-auto max-w-44 rounded-sm bg-white object-contain" />
            ) : (
              <span className="truncate text-[17px] font-semibold">{office.name}</span>
            )}
          </a>
          <p className="ml-auto truncate text-[14px] text-muted-foreground max-md:hidden">{[data.title, number].filter(Boolean).join(" · ")}</p>
          {pdf(<span><span className="max-sm:hidden">Baixar </span>PDF</span>, "max-md:ml-auto h-10 shrink-0")}
        </div>
        <nav ref={tabs} aria-label="Seções do laudo" className="relative flex [scrollbar-width:none] overflow-x-auto border-t px-2 xl:hidden">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={section === n.id || undefined} className={cn("flex h-11 shrink-0 items-center border-b-2 px-3 text-[14px]", section === n.id ? "border-(--office) font-semibold" : "border-transparent text-muted-foreground")}>
              {n.n && `${n.n}. `}{n.label}
            </a>
          ))}
        </nav>
      </header>

      {/* ───────── Folha de rosto ───────── */}
      <div id="capa" className="scroll-mt-28" style={{ background: "var(--office)", color: "var(--office-ink)" }}>
        <div className={cn("grid items-end gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:py-14", pad)}>
          <div className="min-w-0">
            <p className="text-[16px] opacity-85">{data.title}</p>
            <h1 className="h-display mt-3 text-[38px] leading-[1.05] text-balance sm:text-[56px] xl:text-[68px]">{project.name}</h1>
            {place && <p className="mt-4 text-[17px] opacity-85">{place}</p>}
          </div>
          {number && (
            <p className="text-[15px] lg:text-right">
              <span className="block opacity-85">Laudo nº</span>
              <span className="text-[20px] font-semibold tabular-nums">{number}</span>
            </p>
          )}
        </div>
      </div>
      <div className={cn("grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:py-12", pad)}>
        <div className="min-w-0">
          <Facts
            className="lg:grid-cols-1 2xl:grid-cols-2"
            rows={[
              ["Contratante", client.name],
              ["Data da vistoria", data.inspection && fmtDate(data.inspection.date)],
              ["Data de emissão", doc.issued && fmtDate(doc.issued)],
              [data.signer.role, signer],
              ["ART/RRT", data.signer.artRrt],
              ["Elaborado por", office.name],
            ]}
          />
          {conservation && (
            <div className="mt-6 rounded-xl border-2 p-5" style={{ borderColor: conservation.color }}>
              <p className="text-[14px] text-muted-foreground">Estado geral de conservação</p>
              <p className="h-display mt-1 text-[32px] leading-tight" style={{ color: conservation.color }}>{conservation.name}</p>
              <p className="mt-1 text-[16px]">{conservation.hint}</p>
            </div>
          )}
        </div>
        {hero && (
          <a href="#mapa" className="relative mx-auto block h-fit w-fit overflow-hidden rounded-xl bg-canvas" aria-label="Ver o mapa de danos">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.url} alt={hero.name} width={hero.width} height={hero.height} className="block h-auto max-h-[62svh] w-auto max-w-full" />
            <svg viewBox={`0 0 ${hero.width} ${hero.height}`} className="absolute inset-0 size-full" aria-hidden>
              <DamageShapes damages={heroDamages} unit={Math.max(hero.width, hero.height) / 440} />
            </svg>
          </a>
        )}
      </div>

      <div className="border-t xl:grid xl:grid-cols-[280px_minmax(0,1fr)]">
        <nav aria-label="Índice do laudo" className="border-r bg-column max-xl:hidden">
          <ol className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-8 pr-4 pl-8">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} aria-current={section === n.id || undefined} className={cn("flex min-h-10 items-baseline gap-2 rounded-md px-3 py-2 text-[15px] leading-snug", section === n.id ? "bg-muted font-semibold" : "text-muted-foreground hover:text-foreground")}>
                  <span className="w-6 shrink-0 tabular-nums">{n.n && `${n.n}.`}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="min-w-0 [&_section[id]]:scroll-mt-[108px] xl:[&_section[id]]:scroll-mt-16 [&>section:first-child]:border-t-0">
          <Sec s={S.identificacao}>
            <div className="grid gap-10">
              <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
                <div>
                  <h3 className="mb-3 text-[18px] font-semibold">Imóvel</h3>
                  <Facts rows={[["Nome", project.name], ["Tipo", project.kind], ["Endereço", place], ["Ano ou período", project.period], ["Proteção", project.protection], ["Processo ou inscrição", project.process]]} />
                </div>
                {client.name && (
                  <div>
                    <h3 className="mb-3 text-[18px] font-semibold">Contratante</h3>
                    <Facts rows={[["Nome", client.name], ["CNPJ ou CPF", client.document], ["Contato", client.contact]]} />
                  </div>
                )}
              </div>
              <Block title="Descrição técnica do imóvel" p={data.building} />
              <Block title="Histórico de obras, reformas e manutenção" p={data.history} />
              <Block title="Documentos analisados" list={data.documents} />
            </div>
          </Sec>

          {S.objeto && <Sec s={S.objeto} tint><Prose p={data.scope} /></Sec>}

          <Sec s={S.vistoria}>
            <div className="grid gap-10">
              {data.inspection && <Facts className="max-w-[900px]" rows={[["Vistoria", data.inspection.name], ["Data", fmtDate(data.inspection.date)], ["Finalidade da visita", data.inspection.purpose], ["Acompanharam a vistoria", client.companions]]} />}
              <Block title="Condições da vistoria" p={data.conditions} />
              <Block title="Equipamentos e recursos" list={data.equipment} />
              <Block title="Metodologia" p={[...data.methodology, ...(data.ai ? [data.ai] : [])]} />
              <Block title="Normas e referências adotadas" list={data.references} />
              <div>
                <h3 className="mb-2 text-[18px] font-semibold">Critérios de prioridade</h3>
                <p className="mb-3 max-w-[76ch] text-[16px] leading-relaxed text-muted-foreground">Gravidade × urgência × tendência. A gravidade vale de 2 a 5; a urgência e a tendência, de 1 a 5.</p>
                <table className="w-full max-w-[900px] text-[15px]">
                  <thead className="border-b"><tr><th className={th}>Prioridade</th><th className={th}>Pontuação GUT</th><th className={cn(th, "pr-0")}>Prazo adotado neste laudo</th></tr></thead>
                  <tbody>
                    {LEVELS.map((l) => (
                      <tr key={l.level} className="border-b align-baseline">
                        <td className="py-3 pr-5 font-medium"><span className="mr-2.5 inline-block size-3 rounded-sm" style={{ background: l.color }} />{l.level}</td>
                        <td className="py-3 pr-5 tabular-nums">{l.gut}</td>
                        <td className="py-3">{deadline(l.level)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Sec>

          <Sec s={S.diagnostico} tint>
            <Prose p={data.summary} className="text-[18px]" />
            <dl className="mt-8 grid grid-cols-2 border-y sm:flex sm:flex-wrap">
              {facts.map((f) => (
                <div key={f.label} className="flex min-w-0 flex-1 basis-44 flex-col-reverse justify-end py-5 pr-4 sm:border-r sm:pl-5 sm:first:pl-0 sm:last:border-r-0">
                  <dt className="text-[14px] leading-snug text-muted-foreground">{f.label}</dt>
                  <dd className="h-display text-[26px] leading-tight tabular-nums sm:text-[32px]">{f.value}</dd>
                </div>
              ))}
            </dl>
            {damages.length > 0 && (
              <div className="mt-8 max-w-[900px]">
                <div className="flex h-5 overflow-hidden rounded-sm" aria-hidden>
                  {LEVELS.map((l) => {
                    const n = damages.filter((d) => d.level === l.level).length;
                    return n ? <span key={l.level} className="border-r-2 border-column last:border-r-0" style={{ flexGrow: n, background: l.color }} /> : null;
                  })}
                </div>
                <table className="mt-3 w-full text-[15px]">
                  <thead className="border-b"><tr><th className={th}>Prioridade</th><th className={th}>Danos</th><th className={cn(th, "max-sm:hidden")}>Prazo</th>{kpis.totalCents != null && <th className={cn(th, "pr-0 text-right")}>Custo</th>}</tr></thead>
                  <tbody>
                    {LEVELS.map((l) => (
                      <tr key={l.level} className="border-b align-baseline">
                        <td className="py-3 pr-5 font-medium"><span className="mr-2.5 inline-block size-3 rounded-sm" style={{ background: l.color }} />{l.level}. {l.name}</td>
                        <td className="py-3 pr-5 tabular-nums">{damages.filter((d) => d.level === l.level).length}</td>
                        <td className="py-3 pr-5 max-sm:hidden">{deadline(l.level)}</td>
                        {kpis.totalCents != null && <td className="py-3 text-right tabular-nums">{fmtMoney(data.priorities.find((p) => p.level === l.level)?.cents ?? 0)}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Sec>

          {view && S.mapa && (
            <Sec s={S.mapa} intro={<>Cada marca é um dano {view.scaled ? "medido em escala" : "apontado"} sobre a foto do imóvel. Toque em um para ver os detalhes.</>}>
              {views.length > 1 && (
                <div role="group" aria-label="Vistas" className="mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto">
                  {views.map((v) => (
                    <button key={v.id} type="button" aria-pressed={v.id === viewId} onClick={() => { setViewId(v.id); setSelected(null); setLevel(null); }} className={chip(v.id === viewId)}>
                      {v.name} <span className="font-normal text-muted-foreground">{damages.filter((d) => d.viewId === v.id).length}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
                <DamageMap key={view.id} view={view} damages={shown} selected={selected} onSelect={setSelected} className={cn("rounded-2xl lg:h-[74svh]", current ? "h-[44svh] min-h-72" : "h-[68svh] min-h-96")} />
                <div className="flex min-w-0 flex-col gap-4 lg:h-[74svh]">
                  {current && current.viewId === viewId && <DamageCard d={current} onClose={() => setSelected(null)} onStep={shown.length > 1 ? step : undefined} />}
                  <div className="flex min-h-0 flex-1 flex-col rounded-2xl border bg-card max-lg:max-h-[60svh]">
                    <div role="group" aria-label="Filtrar por prioridade" className="flex flex-wrap gap-1.5 border-b p-3">
                      {[{ level: null as number | null, name: "Todos", color: "" }, ...LEVELS.filter((l) => inView.some((d) => d.level === l.level))].map((l) => (
                        <button key={l.name} type="button" aria-pressed={level === l.level} onClick={() => { setLevel(l.level); if (l.level && current && current.level !== l.level) setSelected(null); }} className={cn(chip(level === l.level), "h-9 px-2.5 lg:h-8")}>
                          {l.color && <span className="size-2.5 rounded-full" style={{ background: l.color }} />}
                          {l.name}
                        </button>
                      ))}
                    </div>
                    <ul className="min-h-0 flex-1 overflow-y-auto">
                      {shown.map((d) => (
                        <li key={d.id} className="border-b last:border-b-0">
                          <button type="button" aria-pressed={d.id === selected} onClick={() => setSelected(d.id === selected ? null : d.id)} className={cn("flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] hover:bg-muted", d.id === selected && "bg-muted font-semibold")}>
                            <span className="size-3 shrink-0 rounded-sm" style={{ background: d.color }} />
                            <span className="min-w-0 flex-1 leading-snug">{d.name}</span>
                            <span className="shrink-0 text-[14px] font-normal text-muted-foreground tabular-nums">{quantity(d) ?? d.tag}</span>
                            <span className="size-2.5 shrink-0 rounded-full" style={{ background: levelOf(d.level).color }} title={levelOf(d.level).name} />
                          </button>
                        </li>
                      ))}
                      {!shown.length && <li className="p-5 text-[15px] text-muted-foreground">Nenhum dano apontado nesta vista.</li>}
                    </ul>
                  </div>
                </div>
              </div>
            </Sec>
          )}

          {model && (
            <section id="modelo" className={cn("border-t bg-column py-10 lg:py-14", pad)}>
              <Head title="Modelo 3D">Gire com um dedo ou com o mouse. Para aproximar, use a pinça ou Ctrl + roda do mouse.{model.pins.length > 0 && " Os pontos coloridos são os danos do mapa."}</Head>
              {models.length > 1 && (
                <div role="group" aria-label="Modelos" className="mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto">
                  {models.map((m) => (
                    <button key={m.id} type="button" aria-pressed={m.id === modelId} onClick={() => setModelId(m.id)} className={chip(m.id === modelId)}>
                      {m.name} <span className="font-normal text-muted-foreground">{m.kind === "malha" ? "Modelo" : "Nuvem de pontos"}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className={cn("grid gap-5", current && open3d && model.pins.some((p) => p.damageId === current.id) && "lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]")}>
                <div className="relative h-[68svh] min-h-96 overflow-hidden rounded-2xl bg-[#201515] lg:h-[74svh]">
                  {open3d ? (
                    <ModelStage key={model.id} model={model} damages={damages} selected={selected} onSelect={show} />
                  ) : (
                    <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 px-6 text-center text-white">
                      <Box className="size-10" strokeWidth={1.25} />
                      <Button size="lg" onClick={() => setOpen3d(true)} className="bg-white text-black hover:bg-white/85">
                        Abrir o modelo 3D
                      </Button>
                      <p className="text-[14px] text-white/75">{model.meta?.potree ? "Carrega aos poucos. Prefira o Wi-Fi." : `Baixa ${fmtBytes(model.bytes)}. Prefira o Wi-Fi.`}</p>
                    </div>
                  )}
                </div>
                {current && open3d && model.pins.some((p) => p.damageId === current.id) && (
                  <div>
                    <DamageCard d={current} onClose={() => setSelected(null)} />
                    <Button variant="outline" className="mt-3 w-full" onClick={() => show(current.id, true)}>
                      Ver na foto
                    </Button>
                  </div>
                )}
              </div>
            </section>
          )}

          {compare && (
            <section id="evolucao" className={cn("border-t py-10 lg:py-14", pad)}>
              <Head title="Antes e depois">
                A mesma fachada em {fmtDate(compare.before.date, "MMMM 'de' yyyy")} e em {fmtDate(compare.after.date, "MMMM 'de' yyyy")}.
              </Head>
              <CompareSlider data={compare} />
            </section>
          )}

          {S.fichas && (
            <Sec s={S.fichas} tint intro="Um registro por dano, do mais ao menos urgente. O código é o mesmo no mapa, no plano de ação e no PDF.">
              <div className="grid items-start gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                {(all ? damages : damages.slice(0, FIRST)).map((d) => (
                  <Record key={d.id} d={d} view={viewOf.get(d.viewId)!} deadline={deadline(d.level)} onMap={() => show(d.id, true)} />
                ))}
              </div>
              {!all && damages.length > FIRST && (
                <Button variant="outline" size="lg" className="mt-6 max-sm:w-full" onClick={() => setAll(true)}>
                  Mostrar os {damages.length} registros
                </Button>
              )}
            </Sec>
          )}

          {S.plano && (
            <Sec s={S.plano} intro="O que fazer, em que prazo e em quais danos.">
              <div className="grid gap-10">
                {LEVELS.filter((l) => data.plan.some((r) => r.level === l.level)).map((l) => (
                  <div key={l.level} className="border-t-4" style={{ borderColor: l.color }}>
                    <h3 className="py-3 text-[18px] font-semibold">Prioridade {l.level}: {deadline(l.level)}</h3>
                    <ul>
                      {data.plan.filter((r) => r.level === l.level).map((r) => (
                        <li key={r.action} className="grid gap-x-8 gap-y-2 border-t py-4 md:grid-cols-[minmax(0,1fr)_140px_minmax(0,320px)]">
                          <p className="text-[16px] leading-relaxed font-medium">{r.action}</p>
                          <p className="text-[15px] tabular-nums">{[r.areaM2 > 0 && fmtArea(r.areaM2), r.lengthM > 0 && fmtLength(r.lengthM)].filter(Boolean).join(" · ") || `${r.count} un.`}</p>
                          <p className="flex flex-wrap gap-1.5">
                            {r.tags.map((t) => (
                              <button key={t} type="button" onClick={() => show(byTag.get(t)!.id, true)} className="inline-flex h-9 items-center rounded-md border border-input bg-background px-2 text-[13px] font-medium tabular-nums hover:bg-muted lg:h-7">{t}</button>
                            ))}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Sec>
          )}

          {!!budget?.length && S.custos && (
            <Sec s={S.custos} tint intro="Quantidade medida × preço unitário do tratamento. Não inclui andaimes, canteiro, BDI, impostos nem serviços não visíveis na inspeção.">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[15px]">
                  <thead className="border-b text-[13px] text-muted-foreground max-sm:hidden">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Dano</th>
                      <th className="py-2 pr-4 font-medium">Tratamento</th>
                      <th className="py-2 pr-4 text-right font-medium">Quantidade</th>
                      <th className="py-2 text-right font-medium">Custo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budget.map((r) => (
                      <tr key={r.typeId} className="border-b max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:py-3">
                        <td className="py-3 pr-4 font-medium max-sm:py-0">
                          <span className="flex gap-2.5">
                            <span className="mt-1.5 size-3 shrink-0 rounded-sm" style={{ background: r.color }} />
                            {r.name}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground max-sm:order-3 max-sm:col-span-2 max-sm:py-0 max-sm:text-[14px]">{r.treatment}</td>
                        <td className="py-3 pr-4 text-right whitespace-nowrap tabular-nums max-sm:hidden">{r.quantity}</td>
                        <td className="py-3 text-right font-medium whitespace-nowrap tabular-nums max-sm:py-0">{fmtMoney(r.cents)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="max-sm:flex max-sm:justify-between">
                      <th scope="row" colSpan={3} className="py-4 text-[17px] font-semibold">
                        Total estimado
                      </th>
                      <td className="py-4 text-right text-[17px] font-semibold tabular-nums">{fmtMoney(kpis.totalCents ?? 0)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              {kpis.missing > 0 && <p className="mt-2 text-[14px] text-muted-foreground">{kpis.missing} dano(s) em vistas sem escala não entram no total.</p>}
            </Sec>
          )}

          {S.manutencao && <Sec s={S.manutencao}><Prose p={data.maintenance} /></Sec>}
          {data.sections.filter((s) => s.body).map((s) => (
            <Sec key={s.id} s={s}><Prose p={paragraphs(s.body!)} /></Sec>
          ))}
          {S.conclusao && (
            <Sec s={S.conclusao} tint>
              {conservation && <p className="mb-5 text-[18px]">Estado geral de conservação: <b style={{ color: conservation.color }}>{conservation.name}</b></p>}
              <Prose p={data.conclusion} className="text-[18px]" />
            </Sec>
          )}
          {S.ressalvas && <Sec s={S.ressalvas}><Prose p={data.limitations} /></Sec>}

          <Sec s={S.responsavel} tint>
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
              <div className="grid h-fit gap-8">
                {data.signer.name && (
                  <div>
                    <p className="text-[14px] text-muted-foreground">{data.signer.role}</p>
                    <p className="mt-1 text-[24px] leading-snug font-semibold">{data.signer.name}</p>
                    <Facts className="mt-4" rows={[["Registro profissional", data.signer.registry], ["ART/RRT", data.signer.artRrt]]} />
                  </div>
                )}
                <Block title="Equipe técnica" list={doc.team} />
                <Block title="Histórico de revisões" list={doc.revisions} />
              </div>
              <div>
                <p className="text-[14px] text-muted-foreground">Empresa responsável</p>
                <p className="mt-1 text-[24px] leading-snug font-semibold">{office.name}</p>
                <Facts className="mt-4 sm:grid-cols-1" rows={[["CNPJ ou CPF", office.document], ["Registro no CREA ou CAU", office.registry], ["Contato", office.contact]]} />
                {data.pdf && (
                  <>
                    {pdf("Baixar o laudo em PDF", "mt-6 max-sm:w-full")}
                    <p className="mt-3 text-[14px] text-muted-foreground">Esta página serve para consulta. O documento que vale é o PDF assinado pelo responsável técnico.</p>
                  </>
                )}
              </div>
            </div>
          </Sec>
        </main>
      </div>

      <footer className="border-t bg-chrome">
        <div className={cn("flex flex-wrap items-center justify-between gap-4 py-6 text-[14px] text-muted-foreground", pad)}>
          <p>{[office.name, number].filter(Boolean).join(" · ")}</p>
          <p className="flex items-center gap-2">
            Gerado com <BrandLogo className="h-3.5 w-auto text-foreground" />
          </p>
        </div>
      </footer>
    </div>
  );
}
