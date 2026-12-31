/**
 * Laudo interativo: a página que o cliente do escritório abre por um link privado. Função pura: transforma o
 * diagnóstico no que vai para o navegador do cliente. O que não deve ser visto (preços ocultos, notas internas,
 * confiança da IA, quem revisou) NÃO entra nos dados, em vez de só ficar escondido na tela.
 */
import type { InferSelectModel } from "drizzle-orm";
import type { schema } from "@/lib/db";
import type { Diagnosis } from "@/lib/diagnosis";
import type { LaudoDraft, LaudoText } from "@/lib/laudo-text";
import type { OutputMeta } from "@/lib/model-formats";
import { compareDamages, mapPoints, type DiffStatus } from "@/lib/compare";
import type { GeometryKind, Pt } from "@/lib/geometry";
import { aiStatement, lines, paragraphs } from "@/lib/laudo-text";
import { accentOf, actionPlan, damageTags, docSections, type DocSection, type PlanRow } from "@/lib/laudo-doc";
import { protectionLevels, purposes, severities, siteKinds } from "@/lib/labels";

/** O que o escritório escolhe mostrar no link. Preço nasce desligado: só aparece se a pessoa ligar. */
export type ShareOptions = { showPrices: boolean; show3d: boolean; showCompare: boolean; showPdf: boolean };
export const DEFAULT_SHARE: ShareOptions = { showPrices: false, show3d: true, showCompare: true, showPdf: true };

/** Acima disso, uma nuvem ou malha sem níveis de detalhe trava o navegador do cliente. */
const HEAVY_BYTES = 60 * 1024 * 1024;

export type ReportView = { id: string; name: string; area: string | null; url: string; width: number; height: number; scaled: boolean };
export type ReportDamage = {
  id: string;
  /** Código curto, o mesmo do PDF (ex.: UMI-3). */
  tag: string;
  viewId: string;
  typeId: string;
  name: string;
  category: string;
  color: string;
  pattern: string;
  geometry: GeometryKind;
  points: Pt[];
  area: string | null;
  severity: keyof typeof severities;
  /** 1 imediata · 2 curto prazo · 3 médio prazo · 4 monitorar. */
  level: number;
  /** Notas da matriz: urgência, tendência e o produto G × U × T. */
  urgency: number;
  trend: number;
  gut: number;
  areaM2: number | null;
  lengthM: number | null;
  cause: string | null;
  recommendation: string | null;
  costCents: number | null;
};
/** Ponto do dano no arquivo do modelo (antes de recentrar), quando a vista foi tirada dele. */
export type ReportPin = { damageId: string; at: [number, number, number] };
export type ReportModel = { id: string; name: string; kind: "malha" | "nuvem"; format: string; url: string; bytes: number; meta: OutputMeta | null; pins: ReportPin[] };
export type ReportShot = { url: string; width: number; height: number; label: string; date: string };
export type ReportCompare = {
  before: ReportShot;
  after: ReportShot;
  /** Homografia "depois → antes" (pixels). */
  matrix: number[];
  counts: Record<DiffStatus, number>;
  changes: { id: string; status: DiffStatus; name: string; ratio: number | null; points: Pt[]; geometry: GeometryKind }[];
};
export type ReportData = {
  office: { name: string; logoUrl: string | null; contact: string | null; registry: string | null; document: string | null; accent: string };
  sections: DocSection[];
  doc: { number: string; revision: string; issued: string; conservation: string; revisions: string[]; team: string[]; deadlines: string[] };
  client: { name: string; document: string; contact: string; companions: string };
  /** Textos técnicos: parágrafos, ou itens de lista (documentos, equipamentos e normas). */
  building: string[];
  history: string[];
  documents: string[];
  conditions: string[];
  equipment: string[];
  references: string[];
  maintenance: string[];
  plan: PlanRow[];
  project: { name: string; kind: string; address: string | null; process: string | null; place: string | null; period: string | null; protection: string | null };
  title: string;
  inspection: { name: string; date: string; purpose: string } | null;
  scope: string[];
  summary: string[];
  conclusion: string[];
  methodology: string[];
  limitations: string[];
  /** Declaração do uso de IA, a mesma do PDF. */
  ai: string | null;
  signer: { name: string; role: string; registry: string; artRrt: string };
  kpis: { damages: number; urgent: number; areaM2: number; lengthM: number; totalCents: number | null; missing: number };
  priorities: { level: number; count: number; cents: number | null }[];
  budget: { typeId: string; name: string; color: string; treatment: string; count: number; quantity: string; cents: number }[] | null;
  views: ReportView[];
  damages: ReportDamage[];
  models: ReportModel[];
  compare: ReportCompare | null;
  pdf: boolean;
};

type Output = Pick<InferSelectModel<(typeof schema)["outputs"]>, "id" | "name" | "kind" | "format" | "url" | "bytes" | "meta">;
type Shot = ReportShot & { damages: { id: string; typeId: string; points: Pt[] }[] };
export type ReportInput = {
  site: Pick<InferSelectModel<(typeof schema)["sites"]>, "name" | "kind" | "address" | "protectionBody" | "processNumber" | "city" | "state" | "period" | "protection">;
  office: { name: string; legalName?: string | null; document?: string | null; logoUrl: string | null; contact: string | null; registry: string | null };
  dx: Diagnosis;
  text: LaudoText;
  outputs: Output[];
  compare: { before: Shot; after: Shot; matrix: number[] } | null;
  options: ShareOptions;
};

/** O rascunho do laudo com a escolha do link: preço só sai se os dois deixarem. */
export const draftFor = (draft: LaudoDraft | null, options: ShareOptions): LaudoDraft => ({ ...draft, includeBudget: options.showPrices && draft?.includeBudget !== false });

const nf = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const UNIT = { m2: "m²", m: "m", un: "un." } as const;

/** Leva o centro do dano da imagem para o arquivo 3D de onde a vista foi tirada. */
export function pinOf(v: { heightPx: number; mmPerPixel: number | null; plane: { origin: number[]; normal: number[]; up: number[] } | null }, points: Pt[], factor: number): [number, number, number] | null {
  if (!v.plane || !v.mmPerPixel || !points.length) return null;
  const s = v.mmPerPixel / 1000 / factor;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = ((Math.min(...xs) + Math.max(...xs)) / 2) * s;
  const y = (v.heightPx - (Math.min(...ys) + Math.max(...ys)) / 2) * s;
  const [ux, uy, uz] = v.plane.up as [number, number, number];
  const [nx, ny, nz] = v.plane.normal as [number, number, number];
  // direita = cima × normal (a normal aponta para quem olha a fachada)
  const r = [uy * nz - uz * ny, uz * nx - ux * nz, ux * ny - uy * nx];
  return [0, 1, 2].map((i) => v.plane!.origin[i]! + r[i]! * x + v.plane!.up[i]! * y) as [number, number, number];
}

export function buildReport({ site, office, dx, text, outputs, compare, options }: ReportInput): ReportData {
  const prices = options.showPrices && text.includeBudget;
  const viewIds = new Set(dx.vistas.map((v) => v.id));
  const tags = damageTags(dx.vistas, dx.damages);

  const damages: ReportDamage[] = dx.priorities
    .filter((d) => d.orthophotoId && viewIds.has(d.orthophotoId))
    .map((d) => ({
      id: d.id,
      tag: tags.get(d.id) ?? d.type.code,
      viewId: d.orthophotoId!,
      typeId: d.typeId,
      name: d.type.name,
      category: d.type.category,
      color: d.type.color,
      pattern: d.type.pattern,
      geometry: d.type.geometry,
      points: d.geometry?.points ?? [],
      area: d.elementName,
      severity: d.severity,
      level: d.priority.level,
      urgency: d.urgency,
      trend: d.trend,
      gut: d.gut,
      areaM2: d.type.geometry === "area" ? d.areaM2 : null,
      lengthM: d.type.geometry === "linha" ? d.lengthM : null,
      cause: d.cause,
      recommendation: d.recommendation || dx.prices[d.typeId]?.treatment || null,
      costCents: prices ? d.costCents : null,
    }));

  const models: ReportModel[] = options.show3d
    ? outputs
        .filter((o) => (o.kind === "malha" || o.kind === "nuvem") && o.url && o.url !== "#")
        .map((o) => ({ ...o, meta: (o.meta ?? null) as OutputMeta | null }))
        .filter((o) => (o.meta?.viewable || o.format === "glb") && (o.meta?.potree || o.bytes <= HEAVY_BYTES))
        .map((o) => ({
          id: o.id,
          name: o.name,
          kind: o.kind as "malha" | "nuvem",
          format: o.format,
          url: o.url!,
          bytes: o.bytes,
          meta: o.meta && { upAxis: o.meta.upAxis, level: o.meta.level, potree: o.meta.potree, points: o.meta.points, source: o.meta.source, scale: o.meta.scale },
          pins: dx.vistas
            .filter((v) => v.outputId === o.id)
            .flatMap((v) =>
              dx.damages
                .filter((d) => d.orthophotoId === v.id)
                .map((d) => ({ damageId: d.id, at: pinOf(v, d.geometry?.points ?? [], o.meta?.scale?.factor ?? 1) }))
                .filter((p): p is ReportPin => !!p.at),
            ),
        }))
        // a malha com textura é a mais fácil de entender: vem primeiro
        .sort((a, b) => Number(b.kind === "malha") - Number(a.kind === "malha"))
    : [];

  return {
    office: { name: office.legalName || office.name, logoUrl: office.logoUrl, contact: office.contact, registry: office.registry, document: office.document ?? null, accent: accentOf(text.accent) },
    sections: docSections(text, { views: dx.vistas.length > 0, damages: damages.length > 0, budget: prices && dx.byType.length > 0 }),
    doc: {
      number: text.docNumber,
      revision: text.revision,
      issued: text.issueDate,
      conservation: text.conservation,
      revisions: lines(text.revisions),
      team: lines(text.team),
      deadlines: [text.deadline1, text.deadline2, text.deadline3, text.deadline4],
    },
    client: { name: text.clientName, document: text.clientDocument, contact: text.clientContact, companions: text.companions },
    building: paragraphs(text.building),
    history: paragraphs(text.history),
    documents: lines(text.documents),
    conditions: paragraphs(text.conditions),
    equipment: lines(text.equipment),
    references: lines(text.references),
    maintenance: paragraphs(text.maintenance),
    plan: actionPlan(damages),
    project: {
      address: site.address,
      process: site.processNumber,
      name: site.name,
      kind: siteKinds[site.kind],
      place: [site.city, site.state].filter(Boolean).join(" · ") || null,
      period: site.period,
      protection: site.protection === "nenhuma" ? null : [protectionLevels[site.protection], site.protectionBody].filter(Boolean).join(" · "),
    },
    title: text.title,
    inspection: dx.campaign ? { name: dx.campaign.name, date: dx.campaign.date, purpose: purposes[dx.campaign.purpose] } : null,
    scope: paragraphs(text.scope),
    summary: paragraphs(text.summary),
    conclusion: paragraphs(text.conclusion),
    // sem preços na página, o parágrafo padrão que explica o orçamento também sai
    methodology: paragraphs(text.methodology).filter((p) => prices || !p.startsWith("O orçamento é estimativo")),
    limitations: paragraphs(text.limitations),
    ai: aiStatement(dx.damages),
    signer: { name: text.signerName, role: text.signerRole, registry: text.signerRegistry, artRrt: text.artRrt },
    kpis: {
      damages: dx.kpis.damages,
      urgent: dx.kpis.urgent,
      areaM2: dx.kpis.areaM2,
      lengthM: dx.kpis.cracksM,
      totalCents: prices ? dx.kpis.totalCents : null,
      missing: prices ? dx.kpis.missing : 0,
    },
    priorities: dx.byPriority.map((p) => ({ level: p.level, count: p.count, cents: prices ? p.cents : null })),
    budget: prices
      ? dx.byType.map((r) => ({ typeId: r.typeId, name: r.type.name, color: r.type.color, treatment: r.price.treatment, count: r.count, quantity: `${nf.format(r.qty)} ${UNIT[r.price.unit]}`, cents: r.cents }))
      : null,
    views: dx.vistas.map((v) => ({ id: v.id, name: v.name, area: v.elementName, url: v.url, width: v.widthPx, height: v.heightPx, scaled: !!v.mmPerPixel })),
    damages,
    models,
    compare: options.showCompare && compare ? buildCompare(compare, dx) : null,
    pdf: options.showPdf,
  };
}

function buildCompare({ before, after, matrix }: NonNullable<ReportInput["compare"]>, dx: Diagnosis): ReportCompare {
  const types = new Map(dx.types.map((t) => [t.id, t]));
  const has = (d: { typeId: string; points: Pt[] }) => d.points.length > 0 && types.has(d.typeId);
  const a = before.damages.filter(has);
  const b = after.damages.filter(has).map((d) => ({ ...d, points: mapPoints(matrix, d.points) }));
  const foot = mapPoints(matrix, [[0, 0], [after.width, 0], [after.width, after.height], [0, after.height]]);
  const diff = compareDamages({ a, b, types, W: before.width, H: before.height, footB: foot });
  const row = (d: (typeof a)[number], status: DiffStatus, ratio: number | null) => ({ id: `${status}-${d.id}`, status, ratio, name: types.get(d.typeId)!.name, geometry: types.get(d.typeId)!.geometry, points: d.points });
  const shot = ({ url, width, height, label, date }: Shot): ReportShot => ({ url, width, height, label, date });
  return {
    before: shot(before),
    after: shot(after),
    matrix,
    counts: diff.counts,
    changes: [...b.flatMap((d) => { const r = diff.b.get(d.id); return r ? [row(d, r.status, r.ratio)] : []; }), ...a.filter((d) => diff.a.has(d.id)).map((d) => row(d, "sumiu", null))],
  };
}
