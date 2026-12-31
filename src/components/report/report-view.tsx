"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Box, ChevronDown, ChevronLeft, ChevronRight, Download, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand";
import { fmtArea, fmtLength } from "@/lib/geometry";
import { fmtBytes, fmtDate } from "@/lib/format";
import { severities } from "@/lib/labels";
import { fmtBRL } from "@/lib/pricing";
import type { ReportDamage, ReportData } from "@/lib/report";
import { cn } from "@/lib/utils";
import { CompareSlider } from "./compare-slider";
import { DamageMap, DamageShapes } from "./damage-map";

const ModelStage = dynamic(() => import("./model-stage"), { ssr: false });

const LEVELS = [
  { level: 1, name: "Agora", hint: "Risco ou piora rápida", color: "#ff4400" },
  { level: 2, name: "Curto prazo", hint: "Próxima etapa de obra", color: "#f2b81d" },
  { level: 3, name: "Médio prazo", hint: "Dá para programar", color: "#5aa9e6" },
  { level: 4, name: "Monitorar", hint: "Conferir na próxima vistoria", color: "#9aa8ae" },
];
const levelOf = (l: number) => LEVELS.find((x) => x.level === l) ?? LEVELS[3]!;
const quantity = (d: ReportDamage) => (d.areaM2 != null ? fmtArea(d.areaM2) : d.lengthM != null ? fmtLength(d.lengthM) : null);
const wrap = "mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12";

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
          <dt className="text-[13px] text-muted-foreground">Quando tratar</dt>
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
            <dd className="font-medium tabular-nums">{fmtBRL(d.costCents)}</dd>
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
          <span className="block text-[13px] text-muted-foreground">O que fazer</span>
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

/** Laudo interativo que o cliente do escritório abre pelo link. A marca é a do escritório; o HubScan só assina o rodapé. */
export function ReportView({ data, pdfHref }: { data: ReportData; pdfHref: string }) {
  const { office, project, kpis, views, damages, models, compare, budget } = data;
  const [viewId, setViewId] = useState(views[0]?.id ?? null);
  const [selected, setSelected] = useState<string | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [modelId, setModelId] = useState(models[0]?.id ?? null);
  const [open3d, setOpen3d] = useState(false);
  const [section, setSection] = useState("resumo");
  const mapRef = useRef<HTMLElement>(null);

  const view = views.find((v) => v.id === viewId) ?? null;
  const inView = useMemo(() => damages.filter((d) => d.viewId === viewId), [damages, viewId]);
  const shown = useMemo(() => (level ? inView.filter((d) => d.level === level) : inView), [inView, level]);
  const current = damages.find((d) => d.id === selected) ?? null;
  const model = models.find((m) => m.id === modelId) ?? null;
  const hero = views[0];
  const heroDamages = useMemo(() => damages.filter((d) => d.viewId === hero?.id), [damages, hero?.id]);

  const nav = [
    { id: "resumo", label: "Resumo" },
    ...(views.length ? [{ id: "mapa", label: "Mapa de danos" }] : []),
    ...(models.length ? [{ id: "modelo", label: "Modelo 3D" }] : []),
    ...(compare ? [{ id: "evolucao", label: "Antes e depois" }] : []),
    ...(budget?.length ? [{ id: "custos", label: "Custos" }] : []),
    { id: "parecer", label: "Parecer" },
  ];
  const navKey = nav.map((n) => n.id).join();
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSection(e.target.id)), { rootMargin: "-30% 0px -65% 0px" });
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
    if (scroll) mapRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const step = (n: 1 | -1) => {
    const i = shown.findIndex((d) => d.id === selected);
    const next = shown[(i + n + shown.length) % shown.length];
    if (next) setSelected(next.id);
  };

  const facts = [
    { label: kpis.damages === 1 ? "dano apontado" : "danos apontados", value: String(kpis.damages) },
    { label: kpis.urgent === 1 ? "pede ação imediata" : "pedem ação imediata", value: String(kpis.urgent), hot: kpis.urgent > 0 },
    ...(kpis.areaM2 > 0 ? [{ label: "de área afetada", value: fmtArea(kpis.areaM2) }] : []),
    ...(kpis.lengthM > 0 ? [{ label: "de fissuras e linhas", value: fmtLength(kpis.lengthM) }] : []),
    ...(kpis.totalCents != null ? [{ label: "custo estimado do tratamento", value: fmtBRL(kpis.totalCents) }] : []),
  ];
  const chip = (on: boolean) => cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-[14px] font-medium lg:h-9", on ? "border-primary bg-primary-soft" : "border-input bg-background hover:border-primary-line hover:bg-primary-soft");

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-chrome">
        <div className={cn(wrap, "flex h-14 items-center gap-6 lg:h-16")}>
          <a href="#resumo" className="flex min-w-0 items-center gap-3">
            {office.logoUrl ? (
              <span className="rounded-md bg-white p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={office.logoUrl} alt={office.name} className="h-8 w-auto max-w-40 object-contain" />
              </span>
            ) : (
              <span className="truncate text-[17px] font-semibold">{office.name}</span>
            )}
          </a>
          <nav aria-label="Seções do laudo" className="ml-auto hidden h-full lg:flex">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={section === n.id || undefined} className={cn("flex items-center border-b-2 px-3.5 text-[14px]", section === n.id ? "border-brand font-semibold" : "border-transparent hover:border-border")}>
                {n.label}
              </a>
            ))}
          </nav>
          {data.pdf && (
            <Button asChild className="max-lg:ml-auto">
              <a href={pdfHref} target="_blank" rel="noreferrer">
                <Download /> <span><span className="max-sm:hidden">Baixar </span>PDF</span>
              </a>
            </Button>
          )}
        </div>
        <nav ref={tabs} aria-label="Seções do laudo" className="relative flex [scrollbar-width:none] overflow-x-auto border-t bg-background px-2 lg:hidden">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={section === n.id || undefined} className={cn("flex h-11 shrink-0 items-center border-b-2 px-3 text-[14px]", section === n.id ? "border-brand font-semibold" : "border-transparent text-muted-foreground")}>
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="[&_section[id]]:scroll-mt-[100px] lg:[&_section[id]]:scroll-mt-16">
        <section id="resumo" className="paper-grid border-b bg-column">
          <div className={cn(wrap, "grid items-center gap-10 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-16")}>
            <div>
              <p className="text-[15px] text-muted-foreground">
                {data.title}
                {data.inspection && ` · ${fmtDate(data.inspection.date)}`}
              </p>
              <h1 className="h-display mt-3 text-[38px] leading-[1.05] text-balance sm:text-[56px] xl:text-[68px]">{project.name}</h1>
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
                <span>{project.kind}</span>
                {project.place && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4" /> {project.place}
                  </span>
                )}
                {project.period && <span>{project.period}</span>}
                {project.protection && <span>{project.protection}</span>}
              </p>
              <div className="mt-6 grid max-w-[62ch] gap-3 text-[18px] leading-relaxed">
                {data.summary.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {views.length > 0 && (
                  <Button asChild size="lg">
                    <a href="#mapa">
                      Ver os danos <ArrowRight />
                    </a>
                  </Button>
                )}
                {models.length > 0 && (
                  <Button asChild size="lg" variant="outline">
                    <a href="#modelo" onClick={() => setOpen3d(true)}>
                      <Box /> Abrir em 3D
                    </a>
                  </Button>
                )}
              </div>
            </div>
            {hero && (
              <a href="#mapa" className="group relative mx-auto block w-fit overflow-hidden rounded-2xl bg-canvas" aria-label="Ver o mapa de danos">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.url} alt={hero.name} width={hero.width} height={hero.height} className="block h-auto max-h-[62svh] w-auto max-w-full" />
                <svg viewBox={`0 0 ${hero.width} ${hero.height}`} className="absolute inset-0 size-full" aria-hidden>
                  <DamageShapes damages={heroDamages} unit={Math.max(hero.width, hero.height) / 440} />
                </svg>
              </a>
            )}
          </div>
          <dl className={cn(wrap, "flex flex-wrap border-t bg-background max-sm:grid max-sm:grid-cols-2")}>
            {facts.map((f) => (
              <div key={f.label} className="flex min-w-0 flex-1 basis-44 flex-col-reverse justify-end border-r py-5 pr-4 pl-5 first:pl-0 last:border-r-0 max-sm:border-r-0 max-sm:border-b max-sm:pl-0">
                <dt className="text-[14px] leading-snug text-muted-foreground">{f.label}</dt>
                <dd className={cn("h-display text-[26px] leading-tight tabular-nums sm:text-[32px]", "hot" in f && f.hot && "text-brand-ink")}>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {damages.length > 0 && (
          <section aria-label="Prioridades" className={cn(wrap, "py-12 lg:py-20")}>
            <Head title="O que tratar primeiro">Os danos em ordem de prioridade, por gravidade, urgência e tendência de piorar. Toque em um para ver no mapa.</Head>
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
              {LEVELS.map((lv) => {
                const p = data.priorities.find((x) => x.level === lv.level);
                const list = damages.filter((d) => d.level === lv.level);
                return (
                  <div key={lv.level} className="border-t-4 pt-4" style={{ borderColor: lv.color }}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[18px] font-semibold">{lv.name}</h3>
                      {!!p?.cents && <span className="text-[15px] tabular-nums">{fmtBRL(p.cents)}</span>}
                    </div>
                    <p className="text-[14px] text-muted-foreground">{list.length ? `${list.length} ${list.length === 1 ? "dano" : "danos"} · ${lv.hint}` : "Nenhum dano"}</p>
                    <ul className="mt-3 grid">
                      {list.slice(0, 4).map((d) => (
                        <li key={d.id} className="border-b">
                          <button type="button" onClick={() => show(d.id, true)} className="group flex min-h-11 w-full items-center gap-2 py-2 text-left text-[15px] hover:text-brand-ink">
                            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: d.color }} />
                            <span className="min-w-0 flex-1 leading-snug">{d.name}</span>
                            <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{quantity(d)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {list.length > 4 && (
                      <button type="button" className="mt-3 min-h-10 text-[14px] font-medium underline underline-offset-4" onClick={() => { setLevel(lv.level); show(list[4]!.id, true); setLevel(lv.level); }}>
                        Ver mais {list.length - 4}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {view && (
          <section id="mapa" ref={mapRef} className="border-t bg-column">
            <div className={cn(wrap, "py-12 lg:py-20")}>
              <Head title="Mapa de danos">
                Cada marca é um dano {view.scaled ? "medido em escala" : "apontado"} sobre a foto do imóvel.
              </Head>
              {views.length > 1 && (
                <div role="group" aria-label="Vistas" className="mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto">
                  {views.map((v) => (
                    <button key={v.id} type="button" aria-pressed={v.id === viewId} onClick={() => { setViewId(v.id); setSelected(null); setLevel(null); }} className={chip(v.id === viewId)}>
                      {v.name} <span className="font-normal text-muted-foreground">{damages.filter((d) => d.viewId === v.id).length}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
                <DamageMap key={view.id} view={view} damages={shown} selected={selected} onSelect={setSelected} className={cn("rounded-2xl lg:h-[78svh]", current ? "h-[44svh] min-h-72" : "h-[68svh] min-h-96")} />
                <div className="flex min-w-0 flex-col gap-4 lg:h-[78svh]">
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
                          <button type="button" aria-pressed={d.id === selected} onClick={() => setSelected(d.id === selected ? null : d.id)} className={cn("flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] hover:bg-muted", d.id === selected && "bg-primary-soft font-medium")}>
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
            </div>
          </section>
        )}

        {model && (
          <section id="modelo" className="border-t">
            <div className={cn(wrap, "py-12 lg:py-20")}>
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
              <div className={cn("grid gap-5", current && open3d && model.pins.some((p) => p.damageId === current.id) && "lg:grid-cols-[minmax(0,1fr)_400px]")}>
                <div className="relative h-[68svh] min-h-96 overflow-hidden rounded-2xl bg-[#201515] lg:h-[78svh]">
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
            </div>
          </section>
        )}

        {compare && (
          <section id="evolucao" className="border-t bg-column">
            <div className={cn(wrap, "py-12 lg:py-20")}>
              <Head title="Antes e depois">
                A mesma fachada em {fmtDate(compare.before.date, "MMMM 'de' yyyy")} e em {fmtDate(compare.after.date, "MMMM 'de' yyyy")}.
              </Head>
              <CompareSlider data={compare} />
            </div>
          </section>
        )}

        {!!budget?.length && (
          <section id="custos" className="border-t">
            <div className={cn(wrap, "py-12 lg:py-20")}>
              <Head title="Custo estimado por tipo de dano">Quantidade medida × preço unitário do tratamento. Não inclui andaimes, canteiro, BDI, impostos nem serviços não visíveis na inspeção.</Head>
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
                        <td className="py-3 text-right font-medium whitespace-nowrap tabular-nums max-sm:py-0">{fmtBRL(r.cents)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="max-sm:flex max-sm:justify-between">
                      <th scope="row" colSpan={3} className="py-4 text-[17px] font-semibold">
                        Total estimado
                      </th>
                      <td className="py-4 text-right text-[17px] font-semibold tabular-nums">{fmtBRL(kpis.totalCents ?? 0)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              {kpis.missing > 0 && <p className="mt-2 text-[14px] text-muted-foreground">{kpis.missing} dano(s) em vistas sem escala não entram no total.</p>}
            </div>
          </section>
        )}

        <section id="parecer" className="border-t bg-column">
          <div className={cn(wrap, "grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-20 lg:py-20")}>
            <div>
              <Head title="Parecer técnico" />
              <div className="grid max-w-[70ch] gap-8">
                {[
                  { t: "Conclusões e recomendações", p: data.conclusion },
                  { t: "Objeto e finalidade", p: data.scope },
                  { t: "Ressalvas e limitações", p: data.limitations },
                ]
                  .filter((x) => x.p.length)
                  .map((x) => (
                    <div key={x.t}>
                      <h3 className="text-[18px] font-semibold">{x.t}</h3>
                      <div className="mt-2 grid gap-3 text-[16px] leading-relaxed">
                        {x.p.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                <details className="group border-y">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                    Como o laudo foi feito <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="grid gap-3 pb-6 text-[15px] leading-relaxed text-muted-foreground">
                    {[...data.methodology, ...(data.ai ? [data.ai] : [])].map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </details>
              </div>
            </div>
            <aside className="h-fit rounded-2xl border bg-card p-6">
              {data.signer.name && (
                <>
                  <p className="text-[14px] text-muted-foreground">{data.signer.role}</p>
                  <p className="mt-1 text-[20px] leading-snug font-semibold">{data.signer.name}</p>
                  <p className="mt-1 text-[15px]">{[data.signer.registry, data.signer.artRrt && `ART/RRT ${data.signer.artRrt}`].filter(Boolean).join(" · ")}</p>
                  <hr className="my-5" />
                </>
              )}
              <p className="text-[16px] font-semibold">{office.name}</p>
              {office.registry && <p className="mt-1 text-[15px]">{office.registry}</p>}
              {office.contact && <p className="mt-1 text-[15px] break-words text-muted-foreground">{office.contact}</p>}
              {data.pdf && (
                <>
                  <Button asChild className="mt-5 w-full">
                    <a href={pdfHref} target="_blank" rel="noreferrer">
                      <Download /> Baixar o laudo em PDF
                    </a>
                  </Button>
                  <p className="mt-3 text-[13px] text-muted-foreground">O PDF é o documento para assinar e arquivar.</p>
                </>
              )}
            </aside>
          </div>
        </section>
      </main>

      <footer className="border-t bg-chrome">
        <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-4 py-6 text-[14px] text-muted-foreground")}>
          <p>{office.name}</p>
          <p className="flex items-center gap-2">
            Gerado com <BrandLogo className="h-3.5 w-auto text-foreground" />
          </p>
        </div>
      </footer>
    </div>
  );
}
