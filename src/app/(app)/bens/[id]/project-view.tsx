import type { getSiteDetail } from "@/lib/sites";
import type { Diagnosis } from "@/lib/diagnosis";
import type { listSiteDrawings } from "@/lib/cad/queries";
import type { laudoDefaults, resolveLaudo, TextField } from "@/lib/laudo-text";
import { capturers, editors, type SessionUser } from "@/lib/auth";
import Link from "next/link";
import { ArrowRight, Box, CalendarClock, Camera, Download, Orbit, FileText, GitCompareArrows, ImagePlus, MapPin, Pencil, PenTool, ShieldCheck, Sparkles, Video } from "lucide-react";
import { fmtArea, fmtLength, fmtMmPerPixel } from "@/lib/geometry";
import { fmtBRL } from "@/lib/pricing";
import { canModel, inspectionState, journey } from "@/lib/next-step";
import { createDrawingFromVista } from "@/app/(editor)/editor/actions";
import type { OutputMeta } from "@/lib/model-formats";
import { elementKinds, protectionLevels, purposes, severities, siteKinds, vistaKinds } from "@/lib/labels";
import { fmtBytes, fmtDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BetaBadge } from "@/components/beta-badge";
import { EmptyState, PageBody, PageHeader } from "@/components/page-header";
import { ConfirmButton } from "@/components/confirm-button";
import { deleteCampaign, deleteElement, deleteSite } from "../actions";
import { AddCampaignForm, AddElementForm, NewCaptureForm } from "./panels";
import { ImportModelForm } from "./import-model";
import { LaudoEditor } from "./laudo-editor";
import { SharePanel } from "./share-panel";
import type { Share } from "@/lib/report-share";
import { Bar, Kpi, PriorityBar, ProjectNav, Section, tabHref, type TabId } from "./project-ui";
import { quickCapture, startCapture } from "./capturas/actions";
import { OptimizeCloud } from "./modelos/optimize-cloud";
import { Journey } from "./journey";
import { InspectionForm } from "./inspection-form";

/** Situação da escala de um modelo ou nuvem, em poucas palavras. */
function scaleLabel(meta: OutputMeta | null) {
  const s = meta?.scale;
  if (s?.source === "marcador") return s.doubtful ? "escala duvidosa (conferir)" : "escala pelo marcador";
  if (s) return "escala calibrada";
  return meta?.source === "motor" ? "⚠ sem escala" : "escala do arquivo";
}

type Detail = Awaited<ReturnType<typeof getSiteDetail>>;

export type ProjectViewProps = Detail & {
  user: SessionUser;
  tab: TabId;
  dx: Diagnosis;
  /** Só na aba Laudo. */
  /** Link do laudo interativo desta vistoria (nulo = ainda não criado). */
  share?: Share | null;
  laudo: { defaults: ReturnType<typeof laudoDefaults>; initial: ReturnType<typeof resolveLaudo>; previous?: Partial<Record<TextField, string>> | null } | null;
  /** Nuvens que o motor já está otimizando. */
  optimizing: Set<string | null>;
  siteDrawings: Awaited<ReturnType<typeof listSiteDrawings>>;
  hasLaudoDraft: boolean;
};

/** Tela do projeto com todas as abas. Só apresentação: as consultas ficam em page.tsx. */
export function ProjectView({ user, tab, site, elements, campaigns, outputs, dx, share, laudo, optimizing, siteDrawings, hasLaudoDraft }: ProjectViewProps) {
  const canCapture = capturers.includes(user.role);
  const elementName = Object.fromEntries(elements.map((e) => [e.id, e.name]));
  const qs = dx.campaign ? `?vistoria=${dx.campaign.id}` : "";
  const models = outputs.filter((o) => (o.meta as OutputMeta | null)?.viewable);
  const meshes = models.filter((o) => o.kind !== "nuvem");
  const canEdit = editors.includes(user.role);
  const clouds = outputs.filter((o) => o.kind === "nuvem");
  const vistoriaId = dx.campaign?.id ?? null;
  const link = (t: TabId) => tabHref(site.id, t, vistoriaId);
  const allCaptures = campaigns.flatMap((c) => c.captures);
  const jr = journey({
    captures: allCaptures,
    models: models.length,
    vistas: dx.vistas.length,
    damages: dx.kpis.damages,
    missingCosts: dx.kpis.missing,
    laudo: hasLaudoDraft,
    drawings: siteDrawings.length,
    nextInspection: site.nextInspectionAt,
  });
  const insp = inspectionState(site.nextInspectionAt, todayISO());
  const modelCapture = allCaptures.filter(canModel).at(-1);

  const facts: [string, string | null][] = [
    ["Tipo", siteKinds[site.kind]],
    ["Ano / período", site.period],
    ...(site.protection !== "nenhuma" || site.protectionBody
      ? ([
          ["Proteção", protectionLevels[site.protection]],
          ["Órgão", site.protectionBody],
          ["Processo / inscrição", site.processNumber],
        ] as [string, string | null][])
      : []),
    ["Endereço", [site.address, site.city, site.state].filter(Boolean).join(", ") || null],
  ];

  const maxType = Math.max(0, ...dx.byType.map((r) => r.cents));
  const maxSev = Math.max(0, ...dx.bySeverity.map((r) => r.count));
  const maxEl = Math.max(0, ...dx.byElement.map((r) => r.cents));
  const firstVista = dx.vistas[0];
  const deleteProject = user.role === "admin" && (
    <div className="flex justify-end">
      <ConfirmButton
        action={deleteSite.bind(null, site.id)}
        title={`Excluir "${site.name}"?`}
        description="Áreas, vistorias, vistas, fotos, modelos e danos serão apagados, inclusive do armazenamento. Não dá para desfazer."
        label="Excluir projeto"
      />
    </div>
  );

  /** Vista com escala: a que o RayCAD usa para o desenho técnico. */
  const scaledVista = dx.vistas.find((v) => v.mmPerPixel);
  const drawingButton = (label = "Gerar desenho técnico") =>
    scaledVista && canEdit ? (
      <form action={createDrawingFromVista.bind(null, scaledVista.id)}>
        <Button type="submit" size="lg" variant="brand" className="w-full sm:w-auto">
          <PenTool /> {label}
        </Button>
      </form>
    ) : null;
  const go = (href: string, label: string, icon?: React.ReactNode) => (
    <Button size="lg" variant="brand" className="w-full sm:w-fit" asChild>
      <Link href={href}>
        {icon} {label} {!icon && <ArrowRight />}
      </Link>
    </Button>
  );
  const goOutline = (href: string, label: string) => (
    <Button size="lg" variant="outline" className="w-full bg-transparent sm:w-fit" asChild>
      <Link href={href}>{label}</Link>
    </Button>
  );

  /** Ação do próximo passo da jornada (um botão principal; às vezes um alternativo). */
  const stepAction: Record<typeof jr.current, React.ReactNode> = {
    levantamento: (
      <div className="flex flex-wrap gap-2">
        {canCapture && (
          <form action={quickCapture.bind(null, site.id)} className="w-full sm:w-auto">
            <Button type="submit" size="lg" variant="brand" className="w-full sm:w-auto">
              <Video /> Filmar a fachada
            </Button>
          </form>
        )}
        {canEdit && goOutline(`/bens/${site.id}/ortofotos/nova${qs}`, "Usar uma foto de frente")}
      </div>
    ),
    modelo3d: modelCapture ? go(`/bens/${site.id}/capturas/${modelCapture.id}`, "Abrir a captura para gerar o 3D") : null,
    vista: models[0]
      ? go(`/bens/${site.id}/modelos/${models[0].id}`, "Tirar a vista do modelo 3D")
      : canEdit
        ? go(`/bens/${site.id}/ortofotos/nova${qs}`, "Preparar a vista")
        : null,
    danos: go(firstVista ? `/bens/${site.id}/ortofotos/${firstVista.id}` : link("vistas"), "Procurar danos com IA", <Sparkles />),
    orcamento: (
      <div className="flex flex-wrap gap-2">
        {go(link("danos"), "Revisar orçamento e prioridades")}
        {goOutline("/biblioteca", "Danos e preços do escritório")}
      </div>
    ),
    laudo: go(link("laudo"), "Revisar e gerar o laudo", <FileText />),
    desenho: drawingButton() ?? <p className="text-[14px] text-muted-foreground">Calibre a escala de uma vista para gerar o desenho técnico.</p>,
    revistoria: (
      <div className="grid gap-3">
        {site.nextInspectionAt && (
          <p className={cn("flex items-center gap-2 text-[14px]", insp.kind === "atrasada" && "text-destructive")}>
            <CalendarClock className="size-4" />
            Próxima vistoria em {fmtDate(site.nextInspectionAt)}
            {insp.kind === "atrasada" ? ` · atrasada há ${-insp.days} dia${insp.days === -1 ? "" : "s"}` : insp.kind === "perto" ? ` · em ${insp.days} dia${insp.days === 1 ? "" : "s"}` : ""}
          </p>
        )}
        {canEdit && <InspectionForm siteId={site.id} current={site.nextInspectionAt} interval={site.inspectionIntervalMonths} />}
        {campaigns.length > 1 && (
          <Link href={`/bens/${site.id}/comparar`} className="inline-flex w-fit items-center gap-1.5 text-[14px] text-muted-foreground hover:text-foreground">
            <GitCompareArrows className="size-4" /> Comparar vistorias
          </Link>
        )}
      </div>
    ),
  };

  const typeBars = dx.byType.map((r) => (
    <Bar
      key={r.typeId}
      label={
        <>
          {r.type.name}{" "}
          <span className="text-muted-foreground">
            · {r.type.geometry === "area" ? fmtArea(r.qty) : r.type.geometry === "linha" ? fmtLength(r.qty) : `${r.count} un.`}
          </span>
        </>
      }
      value={r.cents}
      max={maxType}
      right={fmtBRL(r.cents)}
      color={r.type.color}
    />
  ));

  const vistaCards = (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {dx.vistas.map((o) => (
        <li key={o.id} className="min-w-0">
          <Link
            href={`/bens/${site.id}/ortofotos/${o.id}`}
            className="group block overflow-hidden rounded-2xl border bg-card transition-colors hover:border-primary-line"
          >
            <div className="relative aspect-[4/3] bg-canvas">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={o.url} alt="" loading="lazy" className="size-full object-contain" />
              <Badge variant="secondary" className="absolute top-3 left-3 bg-white text-[#201515]">
                {vistaKinds[o.kind]}
              </Badge>
            </div>
            <div className="grid gap-1 p-4">
              <span className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{o.name}</span>
                <span className="shrink-0 text-[14px] font-semibold tabular-nums">{fmtBRL(o.costCents)}</span>
              </span>
              <span className="truncate text-[13px] text-muted-foreground">
                {[o.elementName, `${o.damageCount} ${o.damageCount === 1 ? "dano" : "danos"}`, o.mmPerPixel ? fmtMmPerPixel(o.mmPerPixel) : "sem escala"]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );

  const emptyVistas = (
    <EmptyState icon={ImagePlus} title={`Nenhuma vista ${dx.campaign ? "nesta vistoria" : "ainda"}`}>
      Tire uma foto da fachada com o celular, marque os 4 cantos e informe as medidas: o HubScan corrige a perspectiva e você aponta os danos em escala.
      {canEdit && (
        <div className="mt-3">
          <Button size="sm" asChild>
            <Link href={`/bens/${site.id}/ortofotos/nova${qs}`}>Criar a primeira vista</Link>
          </Button>
        </div>
      )}
    </EmptyState>
  );

  const noDamages = (
    <EmptyState icon={FileText} title="Nenhum dano apontado ainda">
      Abra uma vista e marque os danos: o resumo, as prioridades e o orçamento aparecem aqui.
    </EmptyState>
  );

  return (
    <div className="flex min-w-0 flex-1 max-lg:flex-col">
      <ProjectNav
        name={site.name}
        siteId={site.id}
        active={tab}
        vistoria={vistoriaId}
        counts={{ vistas: dx.vistas.length, danos: dx.kpis.damages, vistorias: campaigns.length, areas: elements.length }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
      <PageHeader
        crumbs={[{ href: "/", label: "Projetos" }, { label: site.name }]}
        title={site.name}
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{siteKinds[site.kind]}</span>
            {(site.city || site.state) && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" /> {[site.city, site.state].filter(Boolean).join(" · ")}
              </span>
            )}
            {site.protection !== "nenhuma" && (
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="size-4" /> {site.protectionBody || protectionLevels[site.protection]}
              </span>
            )}
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2 max-lg:hidden" data-tour="project-actions">
            {canCapture && (
              <form action={quickCapture.bind(null, site.id)}>
                <Button type="submit" variant="outline">
                  <Video /> Capturar
                </Button>
              </form>
            )}
            {canEdit && (
              <Button variant="outline" asChild>
                <Link href={`/bens/${site.id}/ortofotos/nova${qs}`} data-tour="nova-vista">
                  <ImagePlus /> Nova vista
                </Link>
              </Button>
            )}
            <Button asChild>
              <a href={`/bens/${site.id}/laudo${qs}`} target="_blank" rel="noreferrer" data-tour="gerar-laudo">
                <FileText /> Gerar laudo
              </a>
            </Button>
          </div>
        }
      />

      <PageBody className="grid grid-cols-1 gap-5">
        {/* filtro por vistoria: só faz sentido com mais de uma, e só nas abas que dependem dele */}
        {dx.campaigns.length > 1 && (tab === "resumo" || tab === "vistas" || tab === "danos" || tab === "laudo") && (
          <nav className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 text-[14px] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" aria-label="Filtrar por vistoria">
            <span className="mr-1 shrink-0 text-muted-foreground">Vistoria:</span>
            {[{ id: null as string | null, name: "Todas" }, ...dx.campaigns].map((c) => {
              const active = (dx.campaign?.id ?? null) === c.id;
              return (
                <Link
                  key={c.id ?? "all"}
                  href={tabHref(site.id, tab, c.id)}
                  className={cn(
                    "shrink-0 rounded-md border px-3 py-2 font-medium lg:py-1 whitespace-nowrap transition-colors",
                    active ? "border-primary-line bg-primary-soft text-primary" : "hover:bg-muted",
                  )}
                >
                  {c.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* ───────── Resumo ───────── */}
        {tab === "resumo" && (
          <>
            {/* jornada: as 8 etapas sempre visíveis e um único botão com o próximo passo */}
            <Journey
              steps={jr.steps}
              current={jr.current}
              done={jr.done}
              links={{
                levantamento: link("vistorias"),
                modelo3d: link("modelo3d"),
                vista: link("vistas"),
                danos: link("danos"),
                orcamento: link("danos"),
                laudo: link("laudo"),
                desenho: link("desenhos"),
                revistoria: link("vistorias"),
              }}
            >
              {stepAction[jr.current]}
            </Journey>

            {dx.kpis.damages > 0 && (
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-6 xl:grid-cols-[1fr_1fr_1fr_1.4fr_1fr]" data-tour="kpis">
              <Kpi className="md:col-span-2 xl:col-span-1" label="Danos apontados" value={String(dx.kpis.damages)} hint={`em ${dx.vistas.length} vista${dx.vistas.length === 1 ? "" : "s"}`} />
              <Kpi className="md:col-span-2 xl:col-span-1" label="Área afetada" value={fmtArea(dx.kpis.areaM2)} />
              <Kpi className="md:col-span-2 xl:col-span-1" label="Fissuras e linhas" value={fmtLength(dx.kpis.cracksM)} />
              <Kpi
               
                className="md:col-span-3 xl:col-span-1"
                label="Orçamento estimado"
                value={fmtBRL(dx.kpis.totalCents)}
                hint={dx.kpis.missing ? `${dx.kpis.missing} dano(s) sem escala, fora da soma` : "tratamento de todos os danos"}
              />
              <Kpi className="col-span-2 md:col-span-3 xl:col-span-1" label="Prioridade imediata" value={String(dx.kpis.urgent)} hint="GUT ≥ 64" />
            </div>
            )}

            {dx.kpis.damages > 0 ? (
              <div className="grid gap-5 lg:grid-cols-2">
                <Section
                  title="O que tratar primeiro"
                  action={
                    <Link href={link("danos")} className="inline-flex items-center gap-1 text-[14px] text-muted-foreground hover:text-foreground">
                      Ver todos <ArrowRight className="size-3.5" />
                    </Link>
                  }
                >
                  <PriorityBar rows={dx.byPriority} fmt={fmtBRL} />
                  <ul className="grid divide-y rounded-xl border">
                    {dx.priorities.slice(0, 5).map((d) => (
                      <li key={d.id} className="flex min-w-0 items-center gap-3 px-3 py-2 text-[14px]">
                        <span className="inline-flex min-w-11 shrink-0 justify-center rounded-md bg-muted px-2 py-1 text-[13px] font-semibold tabular-nums">{d.gut}</span>
                        <Link href={`/bens/${site.id}/ortofotos/${d.orthophotoId}?dano=${d.id}`} className="flex min-w-0 flex-1 items-center gap-2 hover:underline">
                          <span className="size-3 shrink-0 rounded-full" style={{ background: d.type.color }} />
                          <span className="truncate">{d.type.name}</span>
                        </Link>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{d.costCents == null ? "—" : fmtBRL(d.costCents)}</span>
                      </li>
                    ))}
                  </ul>
                </Section>
                <Section
                  title="Custo por tipo de dano"
                  action={
                    dx.byType.length > 6 ? (
                      <Link href={link("danos")} className="inline-flex items-center gap-1 text-[14px] text-muted-foreground hover:text-foreground">
                        Ver todos <ArrowRight className="size-3.5" />
                      </Link>
                    ) : undefined
                  }
                >
                  <ul className="grid gap-2.5">{typeBars.slice(0, 6)}</ul>
                </Section>
              </div>
            ) : null}
            {deleteProject}
          </>
        )}

        {/* ───────── Vistas ───────── */}
        {tab === "vistas" &&
          (dx.vistas.length === 0 ? (
            emptyVistas
          ) : (
            <Section
              title="Vistas do imóvel"
              description="Fachadas retificadas, plantas e imagens em escala. Abra uma vista para apontar os danos."
              action={
                canEdit && (
                  <Button size="sm" asChild>
                    <Link href={`/bens/${site.id}/ortofotos/nova${qs}`}>
                      <ImagePlus /> Nova vista
                    </Link>
                  </Button>
                )
              }
            >
              {vistaCards}
            </Section>
          ))}

        {/* ───────── Danos ───────── */}
        {tab === "danos" &&
          (dx.kpis.damages === 0 ? (
            noDamages
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <Section title="Por prazo" tone="ink">
                  <PriorityBar rows={dx.byPriority} fmt={fmtBRL} />
                </Section>
                <Section title="Gravidade">
                  <ul className="grid gap-2.5">
                    {dx.bySeverity.map((r) => (
                      <Bar key={r.severity} label={severities[r.severity]} value={r.count} max={maxSev} right={String(r.count)} />
                    ))}
                  </ul>
                </Section>
                {dx.byElement.length > 1 && (
                  <Section title="Custo por área">
                    <ul className="grid gap-2.5">
                      {dx.byElement.map((r) => (
                        <Bar key={r.name} label={`${r.name} · ${r.count} ${r.count === 1 ? "dano" : "danos"}`} value={r.cents} max={maxEl} right={fmtBRL(r.cents)} />
                      ))}
                    </ul>
                  </Section>
                )}
              </div>

              <Section title="Custo por tipo de dano">
                <ul className="grid gap-x-8 gap-y-2.5 md:grid-cols-2">{typeBars}</ul>
              </Section>

              <Section title="Lista de prioridades" description="Danos ordenados pelo GUT (gravidade × urgência × tendência). Clique para abrir na vista.">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-[14px]">
                    <thead className="text-left text-[13px] text-muted-foreground">
                      <tr className="border-b">
                        <th className="py-2.5 pr-3 font-semibold">GUT</th>
                        <th className="py-2.5 pr-3 font-semibold">Dano</th>
                        <th className="py-2.5 pr-3 font-semibold">Vista</th>
                        <th className="py-2.5 pr-3 font-semibold">Quantidade</th>
                        <th className="py-2.5 text-right font-semibold">Custo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dx.priorities.slice(0, 100).map((d) => (
                        <tr key={d.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="py-3 pr-3">
                            <span className="inline-flex min-w-11 shrink-0 justify-center rounded-md bg-muted px-2 py-1 text-[13px] font-semibold tabular-nums">{d.gut}</span>
                          </td>
                          <td className="py-3 pr-3">
                            <Link href={`/bens/${site.id}/ortofotos/${d.orthophotoId}?dano=${d.id}`} className="inline-flex items-center gap-2 hover:underline">
                              <span className="size-3 shrink-0 rounded-full" style={{ background: d.type.color }} />
                              {d.type.name}
                            </Link>
                            <div className="text-[13px] text-muted-foreground">
                              {severities[d.severity]} · {d.priority.label.split(" — ")[1]}
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-muted-foreground">{d.vistaName}</td>
                          <td className="py-3 pr-3 tabular-nums text-muted-foreground">
                            {d.type.geometry === "area" ? fmtArea(d.areaM2) : d.type.geometry === "linha" ? fmtLength(d.lengthM) : "1 un."}
                          </td>
                          <td className="py-3 text-right font-semibold tabular-nums">{d.costCents == null ? "—" : fmtBRL(d.costCents)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {dx.priorities.length > 100 && <p className="text-[13px] text-muted-foreground">Mostrando 100 de {dx.priorities.length}. O laudo traz a lista completa.</p>}
              </Section>
            </>
          ))}

        {/* ───────── Vistorias ───────── */}
        {tab === "vistorias" && (
          <div className="grid gap-5">
          <section className="flex flex-wrap items-center gap-4 rounded-3xl border bg-(image:--promo) p-5 sm:p-6" data-tour="comparar-vistorias">
            <GitCompareArrows className="size-6 shrink-0" />
            <div className="min-w-0 flex-1 max-sm:basis-[70%]">
              <h2 className="text-[18px] font-semibold">Comparar vistorias</h2>
              <p className="mt-1 text-[14px] text-foreground/80">
                Coloque a mesma fachada em duas datas lado a lado e veja o que surgiu, cresceu ou não aparece mais.
              </p>
            </div>
            <Button asChild className="max-sm:w-full">
              <Link href={`/bens/${site.id}/comparar`}>
                Comparar <ArrowRight />
              </Link>
            </Button>
          </section>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <Section
              title="Nova vistoria"
              description="Cada visita ao imóvel (vistoria inicial, monitoramento, obra) agrupa as vistas, os danos e as fotos de campo daquela data."
            >
              {canEdit ? <AddCampaignForm siteId={site.id} today={todayISO()} /> : <p className="text-[14px] text-muted-foreground">Somente técnicos e administradores criam vistorias.</p>}
            </Section>
            <div className="grid min-w-0 content-start gap-3">
              {campaigns.length === 0 ? (
                <EmptyState icon={Camera} title="Nenhuma vistoria ainda">
                  Crie a primeira para começar a registrar fotos de campo e vistas.
                </EmptyState>
              ) : (
                campaigns.map((c) => (
                  <section key={c.id} className="min-w-0 rounded-3xl border bg-card p-5">
                    <div className="relative flex flex-wrap items-center gap-2 pr-9">
                      <Link href={tabHref(site.id, "resumo", c.id)} className="text-[16px] font-semibold hover:underline">
                        {c.name}
                      </Link>
                      <Badge variant="secondary">{purposes[c.purpose]}</Badge>
                      <span className="text-[13px] text-muted-foreground">{fmtDate(c.date)}</span>
                      {canEdit && (
                        <span className="absolute top-0 right-0">
                          <ConfirmButton
                            action={deleteCampaign.bind(null, site.id, c.id)}
                            title="Excluir esta vistoria?"
                            description="As fotos de campo dela também serão apagadas. As vistas ficam no projeto, sem vistoria."
                            size="icon-sm"
                          />
                        </span>
                      )}
                    </div>
                    {c.captures.length > 0 && (
                      <ul className="mt-2 grid gap-0.5">
                        {c.captures.map((k) => (
                          <li key={k.id}>
                            <Link
                              href={`/bens/${site.id}/capturas/${k.id}`}
                              className="-mx-2 flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] hover:bg-muted"
                            >
                              {k.mode === "laser" ? <Box className="size-3.5 text-muted-foreground" /> : <Camera className="size-3.5 text-muted-foreground" />}
                              <span>{k.mode === "laser" ? "Modelo 3D" : k.elementId ? elementName[k.elementId] : "Fotos de campo"}</span>
                              <span className="text-muted-foreground">{k.mode === "laser" ? "" : `· ${k.fileCount} fotos (${fmtBytes(k.totalBytes)})`}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {canCapture && (
                      <NewCaptureForm
                        action={startCapture.bind(null, site.id, c.id)}
                        elements={elements.map((e) => ({ value: e.id, label: e.name }))}
                        canImportModel={false}
                      />
                    )}
                  </section>
                ))
              )}
            </div>
          </div>
          </div>
        )}

        {/* ───────── Áreas ───────── */}
        {tab === "areas" && (
          <Section title="Áreas" description="Partes do imóvel: fachadas, pavimentos, ambientes, cobertura. Cada vista e cada dano fica ligado a uma área.">
            {canEdit && <AddElementForm siteId={site.id} empty={elements.length === 0} />}
            {elements.length > 0 && (
              <ul className="grid divide-y rounded-xl border">
                {elements.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 px-3 py-2 text-[14px]">
                    <span className="min-w-0 flex-1 truncate">{e.name}</span>
                    <span className="text-[13px] text-muted-foreground">{elementKinds[e.kind]}</span>
                    {canEdit && <ConfirmButton action={deleteElement.bind(null, site.id, e.id)} title={`Excluir "${e.name}"?`} size="icon-sm" />}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        {/* ───────── Laudo ───────── */}
        {tab === "laudo" && laudo && (
          <div className="grid gap-4">
            <SharePanel
              key={`${dx.campaign?.id ?? "all"}-${share?.token ?? "novo"}`}
              siteId={site.id}
              campaignId={dx.campaign?.id ?? null}
              campaignName={dx.campaign?.name ?? null}
              manyCampaigns={dx.campaigns.length > 1}
              share={share ?? null}
              canEdit={canEdit}
            />
            <div className="mt-4 flex flex-wrap items-start gap-3">
              <p className="min-w-0 flex-1 text-[14px] text-muted-foreground">
                Edite o texto do laudo antes de gerar o PDF. Cada campo já vem com o texto padrão; só o que você mudar fica salvo
                {dx.campaign ? <> para a vistoria <b className="font-medium text-foreground">{dx.campaign.name}</b></> : " para o laudo de todas as vistorias"}.
              </p>
            </div>
            <LaudoEditor
              key={dx.campaign?.id ?? "all"}
              siteId={site.id}
              campaignId={dx.campaign?.id ?? null}
              defaults={laudo.defaults}
              initial={laudo.initial}
              previous={laudo.previous ?? null}
              damages={dx.damages.map((d) => ({ cause: d.cause, recommendation: d.recommendation }))}
              pdfHref={`/bens/${site.id}/laudo${qs}`}
              canEdit={canEdit}
            />
          </div>
        )}

        {/* ───────── Modelo 3D (beta) ───────── */}
        {/* ───────── Desenho técnico (RayCAD) ───────── */}
        {tab === "desenhos" && (
          <Section
            title="Desenho técnico"
            description="Desenhe a fachada por cima da vista em escala: janelas e portas em blocos que mudam juntos, IA que acha as parecidas e pranchas com carimbo em PDF ou DXF."
          >
            {siteDrawings.length > 0 && (
              <ul className="grid divide-y rounded-xl border">
                {siteDrawings.map((d) => (
                  <li key={d.id}>
                    <Link href={`/editor/${d.id}`} className="flex min-w-0 items-center gap-3 px-3 py-2.5 text-[14px] hover:bg-muted/50">
                      <PenTool className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate font-medium">{d.name}</span>
                      <span className="hidden shrink-0 truncate text-[13px] text-muted-foreground sm:inline">sobre {d.vista}</span>
                      <span className="shrink-0 text-[13px] text-muted-foreground">{fmtDate(d.updatedAt.toISOString())}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {canEdit &&
              (dx.vistas.some((v) => v.mmPerPixel) ? (
                <div className="grid gap-2">
                  <span className="label">Gerar desenho técnico a partir de uma vista</span>
                  <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {dx.vistas
                      .filter((v) => v.mmPerPixel)
                      .map((v) => (
                        <li key={v.id} className="flex min-w-0 items-center gap-3 rounded-xl border p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={v.url} alt="" loading="lazy" className="size-12 shrink-0 rounded bg-canvas object-contain" />
                          <span className="min-w-0 flex-1 truncate text-[14px]">{v.name}</span>
                          <form action={createDrawingFromVista.bind(null, v.id)}>
                            <Button type="submit" size="sm" variant="outline">
                              <PenTool /> Gerar
                            </Button>
                          </form>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : (
                <p className="text-[14px] text-muted-foreground">Calibre a escala de uma vista para gerar o desenho técnico.</p>
              ))}
          </Section>
        )}

        {tab === "modelo3d" && (
          <>
            <Section
              title="Modelo 3D"
              description="Módulo em teste. A malha 3D com textura gerada pela captura em vídeo (ou importada). Calibre a escala com uma medida real e gere vistas em escala das paredes. As nuvens de pontos ficam na aba Nuvem de pontos."
              action={<BetaBadge />}
            >
              {meshes.length === 0 ? (
                <p className="text-[14px] text-muted-foreground">Nenhum modelo 3D neste projeto.</p>
              ) : (
                <ul className="grid divide-y rounded-xl border">
                  {meshes.map((o) => {
                    return (
                      <li key={o.id} className="flex min-w-0 items-center gap-3 px-3 py-2.5 text-[14px]">
                        <Box className="size-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{o.name}</span>
                          <span className="text-[13px] text-muted-foreground">
                            {o.format.toUpperCase()} · {fmtBytes(o.bytes)} · {scaleLabel(o.meta as OutputMeta | null)}
                          </span>
                        </span>
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/bens/${site.id}/modelos/${o.id}`}>Abrir</Link>
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Section>
            {canEdit && (
              <Section title="Importar modelo" description="Arquivos GLB, LAS, PLY, XYZ e PTS abrem no visualizador. Os demais formatos ficam só para download.">
                {campaigns.length === 0 ? (
                  <p className="text-[14px] text-muted-foreground">
                    Crie uma vistoria primeiro: o modelo fica guardado dentro dela.{" "}
                    <Link href={link("vistorias")} className="font-medium underline-offset-4 hover:underline">
                      Ir para Vistorias
                    </Link>
                  </p>
                ) : (
                  <ImportModelForm
                    action={startCapture.bind(null, site.id)}
                    campaigns={campaigns.map((c) => ({ value: c.id, label: `${c.name} · ${fmtDate(c.date)}` }))}
                    elements={elements.map((e) => ({ value: e.id, label: e.name }))}
                  />
                )}
              </Section>
            )}
          </>
        )}

        {/* ───────── Nuvem de pontos (beta) ───────── */}
        {tab === "nuvem" && (
          <Section
            title="Nuvem de pontos"
            description="Milhões de pontos medidos da fachada. Nuvens otimizadas abrem na hora e carregam só o que aparece na tela; as demais precisam ser otimizadas uma vez pelo motor."
            action={<BetaBadge />}
          >
            {clouds.length === 0 ? (
              <p className="text-[14px] text-muted-foreground">
                Nenhuma nuvem neste projeto ainda. Grave um vídeo em <b className="font-medium text-foreground">Capturar</b> e gere o modelo 3D, ou importe um
                arquivo LAS na aba{" "}
                <Link href={link("modelo3d")} className="font-medium underline-offset-4 hover:underline">
                  Modelo 3D
                </Link>
                .
              </p>
            ) : (
              <ul className="grid divide-y rounded-xl border">
                {clouds.map((o) => {
                  const meta = o.meta as OutputMeta | null;
                  const ready = !!meta?.potree;
                  const viewable = !!meta?.viewable;
                  const points = o.pointCount ?? meta?.points ?? null;
                  return (
                    <li key={o.id} className="flex min-w-0 flex-wrap items-center gap-3 px-3 py-3 text-[14px]">
                      <Orbit className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 max-sm:basis-[calc(100%-2rem)]">
                        <span className="block truncate">{o.name}</span>
                        <span className="text-[13px] text-muted-foreground">
                          {points ? `${points.toLocaleString("pt-BR")} pontos · ` : ""}
                          {fmtBytes(o.bytes)} · {scaleLabel(meta)} · {fmtDate(o.createdAt.toISOString().slice(0, 10))}
                        </span>
                      </span>
                      {ready ? (
                        <Badge variant="secondary">Otimizada</Badge>
                      ) : ["las", "laz"].includes(o.format) ? (
                        <OptimizeCloud siteId={site.id} outputId={o.id} canEdit={canEdit} queued={optimizing.has(o.id)} />
                      ) : null}
                      <Button size="sm" variant="ghost" asChild>
                        <a href={o.url ?? "#"} download aria-label="Baixar o arquivo original">
                          <Download />
                        </a>
                      </Button>
                      {viewable && (ready || o.bytes <= 60 * 1024 * 1024) && (
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/bens/${site.id}/modelos/${o.id}`}>Abrir</Link>
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        )}

        {/* ───────── Ficha ───────── */}
        {tab === "ficha" && (
          <Section
            title="Ficha do projeto"
            action={
              canEdit && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/bens/${site.id}/editar`}>
                    <Pencil /> Editar ficha
                  </Link>
                </Button>
              )
            }
          >
            <dl className="grid text-[14px]">
              {facts.map(([k, v]) => (
                <div key={k} className="grid gap-0.5 border-b py-3 last:border-0 sm:grid-cols-[200px_1fr] sm:gap-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="min-w-0">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            {site.description && <p className="border-t pt-3 text-[14px] whitespace-pre-line text-foreground/85">{site.description}</p>}
          </Section>
        )}
      </PageBody>
      </div>
    </div>
  );
}
