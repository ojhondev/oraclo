/**
 * Dados FICTÍCIOS da prévia de desenvolvimento (/previa). Nada aqui vem do banco nem vai para ele.
 * As fotos são as do projeto de exemplo do site: nunca dar nome, cidade ou "caso real" a elas.
 */
import type { InferSelectModel } from "drizzle-orm";
import type { schema } from "@/lib/db";
import type { SessionUser } from "@/lib/auth";
import type { Diagnosis } from "@/lib/diagnosis";
import { DEFAULT_DAMAGE_TYPES } from "@/lib/damage-defaults";
import { budget, damageCostCents, gut, priceMap, priority } from "@/lib/pricing";
import { laudoDefaults, resolveLaudo } from "@/lib/laudo-text";
import { buildReport, DEFAULT_SHARE, draftFor } from "@/lib/report";
import { IMG, MATRIZ, TORRES, type Damage as Exemplo, type Pt } from "@/lib/hub/demo";

type Row<K extends "sites" | "elements" | "campaigns" | "captures" | "outputs" | "orthophotos" | "damages" | "damageTypes" | "damageSuggestions" | "leads" | "captureFiles" | "processingJobs" | "qualityReports"> = InferSelectModel<(typeof schema)[K]>;

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const dia = (d: string) => new Date(`${d}T14:20:00Z`);
export const SITE = uid(1);
export const VISTA = uid(31);
export const ORG = uid(900);

export const user: SessionUser = { id: uid(901), orgId: ORG, orgName: "Escritório Exemplo", name: "Marina Prado", email: "marina@exemplo.com.br", role: "admin", onboarded: true, platformRole: null };

const site = (n: number, name: string, city: string | null, state: string | null, kind: Row<"sites">["kind"], next: string | null = null): Row<"sites"> => ({
  id: uid(n), orgId: ORG, name, kind, city, state, address: null, lat: null, lng: null, protection: n === 1 ? "municipal" : "nenhuma",
  protectionBody: null, processNumber: null, period: n === 1 ? "Século XVIII" : null, description: null, isDemo: false, nextInspectionAt: next, inspectionIntervalMonths: next ? 6 : null,
  createdAt: dia("2026-10-02"), updatedAt: dia("2026-12-20"),
});
export const sites = [
  site(1, "Igreja de exemplo", "Cidade Exemplo", "MG", "igreja", "2027-06-10"),
  site(2, "Edifício de exemplo", "Cidade Exemplo", "SP", "outro"),
  site(3, "Casarão de exemplo", null, null, "outro"),
];
export const recent = { sites: sites.map(({ id, name }) => ({ id, name })) };

export const types: Row<"damageTypes">[] = DEFAULT_DAMAGE_TYPES.map((t, i) => ({ ...t, id: uid(100 + i), orgId: null, sortOrder: i }));
const typeOf = (code: string) => types.find((t) => t.code === code) ?? types[0]!;
export const prices = priceMap(types, []);

const elements: Row<"elements">[] = ["Fachada principal", "Torres"].map((name, i) => ({ id: uid(11 + i), siteId: SITE, name, kind: "fachada", sortOrder: i, createdAt: dia("2026-10-02") }));
const campaign = (n: number, name: string, date: string): Row<"campaigns"> => ({ id: uid(n), siteId: SITE, name, purpose: "levantamento", date, notes: null, createdBy: user.id, createdAt: dia(date) });
const campaigns = [campaign(21, "Vistoria de dezembro", "2026-12-12"), campaign(22, "Vistoria de junho", "2026-06-10")];

const vista = (n: number, name: string, url: string, w: number, h: number, camp: number, el: number): Row<"orthophotos"> => ({
  id: uid(n), siteId: SITE, campaignId: uid(camp), kind: "imagem", sourceUrl: null, rectification: null, elementId: uid(el), outputId: null, name, plane: null, mmPerPixel: 10, calibration: null,
  widthPx: w, heightPx: h, url, createdAt: dia("2026-12-12"),
} as Row<"orthophotos">);
export const vistas = [vista(31, "Fachada principal", IMG.matriz, 1350, 1950, 21, 11), vista(32, "Torres", IMG.se, 1950, 1330, 21, 12)];

const nivel = (g: number): Pick<Row<"damages">, "severity" | "urgency" | "trend"> =>
  g >= 75 ? { severity: "critica", urgency: 4, trend: 4 } : g >= 64 ? { severity: "alta", urgency: 4, trend: 4 } : g >= 48 ? { severity: "alta", urgency: 4, trend: 3 } : g >= 27 ? { severity: "media", urgency: 3, trend: 3 } : { severity: "media", urgency: 3, trend: 2 };
const damage = (d: Exemplo, n: number, v: number, el: number): Row<"damages"> => ({
  id: uid(n), siteId: SITE, orthophotoId: uid(v), elementId: uid(el), typeId: typeOf(d.code).id, geometry: { points: d.points }, ...nivel(d.gut), areaM2: d.areaM2, lengthM: null, cause: null,
  recommendation: null, notes: null, source: "ia_deteccao" as const, aiConfidence: d.conf / 100, aiDetector: "exemplo", reviewedBy: user.id, reviewedAt: dia("2026-12-13"), createdBy: user.id, createdAt: dia("2026-12-13"),
});
const conhecidos = (l: Exemplo[]) => l.filter((d) => types.some((t) => t.code === d.code));
/** Na vista principal, os três últimos ficam como sugestão da IA à espera de revisão. */
const matriz = conhecidos(MATRIZ);
export const damages = [...matriz.slice(0, -3).map((d, i) => damage(d, 200 + i, 31, 11)), ...conhecidos(TORRES).map((d, i) => damage(d, 260 + i, 32, 12))];
const sugestao = (d: Exemplo, i: number): Row<"damageSuggestions"> => ({
  id: uid(300 + i), siteId: SITE, orthophotoId: VISTA, typeId: typeOf(d.code).id, geometry: { points: d.points.length > 2 ? d.points : caixa(d.points[0]!) }, confidence: d.conf / 100, detector: "exemplo", reason: null,
  status: "pendente", damageId: null, reviewedBy: null, reviewedAt: null, createdBy: user.id, createdAt: dia("2026-12-13"),
});
export const suggestions = matriz.slice(-3).map(sugestao);
/** Todos os danos da vista ainda como sugestão, um de cada tipo primeiro (?ia=1, prints do site). */
export const todasSugestoes = [...matriz].sort((a, b) => matriz.filter((d) => d.code === a.code).indexOf(a) - matriz.filter((d) => d.code === b.code).indexOf(b)).map((d, i) => sugestao(d, i + 20));
function caixa([x, y]: Pt): Pt[] {
  return [[x - 30, y - 26], [x + 26, y - 32], [x + 34, y + 20], [x - 22, y + 30]];
}

function diagnosis(vazio: boolean): Diagnosis {
  const vs = vazio ? [] : vistas;
  const el = (id: string | null) => elements.find((e) => e.id === id)?.name ?? null;
  const list = (vazio ? [] : damages).map((d) => {
    const score = gut(d);
    return { ...d, type: types.find((t) => t.id === d.typeId)!, vistaName: vs.find((v) => v.id === d.orthophotoId)!.name, elementName: el(d.elementId), costCents: damageCostCents(d, prices), gut: score, priority: priority(score) };
  });
  const orc = budget(list, prices);
  const cents = (l: typeof list) => l.reduce((s, d) => s + (d.costCents ?? 0), 0);
  return {
    types, prices,
    campaigns: vazio ? [] : campaigns.map(({ id, name, date, purpose }) => ({ id, name, date, purpose })),
    campaign: null,
    vistas: vs.map((v) => { const ds = list.filter((d) => d.orthophotoId === v.id); return { ...v, elementName: el(v.elementId), damageCount: ds.length, costCents: cents(ds) }; }),
    damages: list,
    kpis: { damages: list.length, areaM2: list.reduce((s, d) => s + (d.areaM2 ?? 0), 0), cracksM: 0, totalCents: orc.totalCents, missing: orc.missing, urgent: list.filter((d) => d.priority.level === 1).length },
    byType: orc.rows.map((r) => ({ ...r, type: types.find((t) => t.id === r.typeId)!, price: prices[r.typeId]! })),
    bySeverity: (["critica", "alta", "media", "baixa"] as const).map((severity) => ({ severity, count: list.filter((d) => d.severity === severity).length })),
    byPriority: [1, 2, 3, 4].map((level) => { const l = list.filter((d) => d.priority.level === level); return { level, count: l.length, cents: cents(l) }; }),
    byElement: elements.map((e) => { const l = list.filter((d) => d.elementId === e.id); return { name: e.name, count: l.length, cents: cents(l) }; }).filter((e) => e.count).sort((a, b) => b.cents - a.cents),
    priorities: [...list].sort((a, b) => b.gut - a.gut || (b.costCents ?? 0) - (a.costCents ?? 0)),
  };
}

const output = (n: number, name: string, kind: string, format: string, bytes: number): Row<"outputs"> => ({
  id: uid(n), siteId: SITE, captureId: null, kind: kind as Row<"outputs">["kind"], format, name, storageKey: "", url: null, bytes, pointCount: null, epsg: null, meta: { viewable: true }, createdAt: dia("2026-12-12"),
});
const outputs = [output(41, "Fachada principal", "malha", "glb", 48_000_000), output(42, "Nuvem da fachada", "nuvem", "laz", 210_000_000)];
const capture: Row<"captures"> = {
  id: uid(51), campaignId: uid(21), elementId: uid(11), mode: "video", status: "concluida", device: "Celular", fileCount: 2, totalBytes: 640_000_000, checklist: null, notes: null, submittedAt: dia("2026-12-12"), createdBy: user.id, createdAt: dia("2026-12-12"),
} as Row<"captures">;

const quadro = (i: number): Row<"captureFiles"> => ({ id: uid(400 + i), captureId: capture.id, kind: "foto", storageKey: "", filename: `quadro-${i}.jpg`, bytes: 900_000, width: 1920, height: 1080, sharpness: i === 3 ? 4 : 120, url: [IMG.matriz, IMG.se][i % 2]!, contentType: "image/jpeg", pass: 1, clientId: null, takenAt: null, createdAt: dia("2026-12-12") });
const job = (p: Partial<Row<"processingJobs">>) => ({ id: uid(501), captureId: capture.id, stage: "nuvem_densa", status: "rodando", quality: "rapido", outputId: null, progress: 62, gpuSeconds: 0, costCents: 0, error: null, log: null, startedAt: null, finishedAt: null, createdAt: dia("2026-12-12"), ...p }) as Row<"processingJobs">;
/** Uma captura em cada momento: recém-criada, gerando o modelo, com o modelo pronto, com falha ou só com modelo importado. */
export function captura(estado: string) {
  const vazia = estado === "inicial" || estado === "laser-vazio";
  const laser = estado.startsWith("laser");
  const cap = { ...capture, mode: laser ? "laser" : "video", fileCount: vazia ? 0 : 184, totalBytes: vazia ? 0 : 166_000_000 } as Row<"captures">;
  const pronto = estado === "pronto" || estado === "laser";
  return {
    capture: cap, campaign: campaigns[0]!, elementName: "Fachada principal",
    files: vazia || laser ? [] : Array.from({ length: 12 }, (_, i) => quadro(i)),
    results: pronto ? outputs.map((o) => ({ ...o, url: "#", meta: { viewable: o.kind === "malha" } })) : [],
    job: vazia || laser ? null : estado === "pronto" ? job({ status: "concluido", stage: "concluido", progress: 100 }) : estado === "falhou" ? job({ status: "falhou", error: "Poucos quadros se encaixaram." }) : estado === "gravado" ? null : job({}),
    report: estado === "pronto" ? ({ id: uid(502), captureId: cap.id, photosUsed: 171, photosDiscarded: 13, reprojectionErrorPx: null, rmsResidualMm: null, maxResidualMm: null, approved: false, createdAt: dia("2026-12-12") } satisfies Row<"qualityReports">) : null,
  };
}
export const opcoes = { elements: elements.map(({ id, name }) => ({ id, name })), campaigns: campaigns.map(({ id, name }) => ({ id, name })) };
export const laboratorio = {
  rows: vistas.map((v) => ({ id: v.id, name: v.name, url: v.url, mm: v.mmPerPixel, w: v.widthPx, h: v.heightPx, site: sites[0]!.name, fromCloud: v.outputId })),
  drawings: [{ id: uid(61), name: "Fachada principal", vista: "Fachada principal", updatedAt: dia("2026-12-18") }, { id: uid(62), name: "Detalhe da portada", vista: null, updatedAt: dia("2026-12-10") }],
};

export function project(vazio: boolean) {
  const dx = diagnosis(vazio);
  const s = vazio ? sites[2]! : sites[0]!;
  const base = { summaryFacts: { ...dx.kpis, vistas: dx.vistas.length }, author: { name: user.name, professionalId: null } };
  return {
    user, site: s, dx,
    elements: vazio ? [] : elements,
    campaigns: vazio ? [] : campaigns.map((c, i) => ({ ...c, captures: i ? [] : [capture] })),
    outputs: vazio ? [] : outputs,
    optimizing: new Set<string | null>(),
    siteDrawings: vazio ? [] : [{ id: uid(61), name: "Fachada principal", updatedAt: dia("2026-12-18"), vista: "Fachada principal" }],
    hasLaudoDraft: false,
    laudo: () => ({ defaults: laudoDefaults(base), initial: resolveLaudo(null, base), previous: { references: "ABNT NBR 5674" } }),
  };
}

export const maps = vistas.map((v) => ({ id: v.id, siteId: SITE, siteName: sites[0]!.name, elementName: elements.find((e) => e.id === v.elementId)!.name, name: v.name, kind: v.kind, url: v.url, mmPerPixel: v.mmPerPixel, createdAt: v.createdAt, damageCount: damages.filter((d) => d.orthophotoId === v.id).length }));
export const models = outputs.map((o) => ({ id: o.id, siteId: SITE, siteName: sites[0]!.name, name: o.name, format: o.format, bytes: o.bytes, meta: o.meta, createdAt: o.createdAt }));
export const members = [
  { id: user.id, name: user.name, email: user.email, role: "admin" as const, active: true, professionalId: "CAU A00000-0" },
  { id: uid(902), name: "Rafael Nunes", email: "rafael@exemplo.com.br", role: "admin" as const, active: true, professionalId: null },
];
export const invites = [{ id: uid(910), email: "obra@exemplo.com.br", role: "admin" as const, expiresAt: new Date(Date.now() + 5 * 864e5) }];
export const org = { name: user.orgName, legalName: null, document: null, registry: null, contact: "contato@exemplo.com.br", logoUrl: null, consent: false, at: null };
export const leads = [{ id: uid(920), name: "Pessoa Exemplo", email: "pessoa@exemplo.com.br", phone: null, message: "Gostaria de saber como funciona.", status: "novo", createdAt: dia("2026-12-20") }] as unknown as Row<"leads">[];

/** Duas vistorias da mesma foto: na segunda, um dano cresceu, um sumiu e um apareceu. */
export function comparison() {
  const v = (n: number, date: string, label: string) => ({ id: uid(n), name: "Fachada principal", url: IMG.matriz, width: 1350, height: 1950, mmPerPixel: 10, label, date });
  const base = damages.filter((d) => d.orthophotoId === VISTA).map((d) => ({ id: d.id, typeId: d.typeId, points: d.geometry!.points, areaM2: d.areaM2, lengthM: null }));
  const maior = (p: [number, number][]) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; return p.map(([x, y]): [number, number] => [cx + (x - cx) * 1.35, cy + (y - cy) * 1.35]); };
  return {
    a: v(71, "2026-06-10", "Vistoria de junho · 10/06/2026"), b: v(31, "2026-12-12", "Vistoria de dezembro · 12/12/2026"),
    damagesA: base.slice(0, -1),
    damagesB: base.slice(1).map((d, i) => (i === 2 ? { ...d, points: maior(d.points), areaM2: (d.areaM2 ?? 0) * 1.82 } : d)),
    alignment: { pairs: [], matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1], rmsPx: 0.8 },
  };
}

export const home = sites.map((s, i) => ({ id: s.id, name: s.name, kind: i ? "Outro" : "Igreja", city: s.city, state: s.state, protection: i ? null : "Tombado", inspection: i ? null : { late: false, label: "Vistoria em 12 dias" }, elementCount: i ? 0 : 2, damageCount: i ? 0 : damages.length }));

/** Texto e diagnóstico do laudo de exemplo, usados na página interativa e no PDF. */
export function laudoExemplo(precos: boolean, extra: Partial<typeof DEFAULT_SHARE> = {}) {
  const dx = diagnosis(false);
  const options = { ...DEFAULT_SHARE, ...extra, showPrices: precos };
  const draft = {
    summary: "A fachada está estável, mas a água já entra pelo alto das torres e pela base. Três pontos pedem ação imediata; os demais podem seguir um plano de obra por etapas.",
    conclusion: "Recomenda-se começar pela origem da umidade: rever calhas, rufos e o arremate das cúpulas antes de qualquer pintura.\n\nCom a água controlada, seguir para a consolidação do reboco e, por fim, a limpeza e a repintura com material compatível.",
    limitations: "A cobertura e o interior das torres não foram vistoriados nesta visita.\n\nNão foram feitos ensaios, sondagens nem abertura de prospecções. As medidas valem para a data da vistoria.",
    docNumber: "EX-2026-014", revision: "01", issueDate: "2026-12-18", accent: "#1f4e5f",
    clientName: "Contratante de exemplo", clientDocument: "00.000.000/0000-00", clientContact: "contratante@exemplo.com.br", companions: "Zelador do imóvel",
    scope: "Avaliar o estado de conservação das fachadas e das torres, registrar os danos visíveis e indicar a ordem das intervenções, para orientar a contratação da obra.",
    building: "Edificação religiosa em alvenaria, com duas torres laterais, fachada rebocada e pintada, cunhais e molduras em pedra e esquadrias de madeira.",
    history: "Segundo o contratante, a última pintura das fachadas foi feita há cerca de oito anos. Não há registro de manutenção das calhas.",
    documents: "Levantamento arquitetônico fornecido pelo contratante\nFotografias da vistoria de junho de 2026",
    conditions: "Vistoria feita de dia, com tempo seco e luz natural. As fachadas foram observadas do nível do solo, sem andaime.",
    equipment: "Câmera fotográfica\nTrena a laser\nBinóculo",
    conservation: "regular" as const,
    maintenance: "Não foi apresentado plano de manutenção. Recomenda-se limpar as calhas a cada seis meses e revisar a pintura e as juntas uma vez por ano.",
    deadline1: "Até 30 dias", deadline2: "Até 6 meses", deadline3: "Até 12 meses",
    team: "Marina Prado, arquiteta\nRafael Nunes, levantamento em campo",
    revisions: "Rev. 00, 15/12/2026: emissão inicial\nRev. 01, 18/12/2026: inclusão do histórico do imóvel",
    extras: [{ title: "Orientações para a obra", body: "Antes de iniciar, proteger os elementos de pedra e testar a argamassa em uma área pequena e pouco visível." }],
  };
  const author = { name: user.name, professionalId: "CAU A00000-0" };
  const text = resolveLaudo(draftFor(draft, options), { author, summaryFacts: { ...dx.kpis, vistas: dx.vistas.length } });
  return { dx: { ...dx, campaign: dx.campaigns[0]! }, author, text, options, site: sites[0]! };
}

/** Laudo interativo de exemplo. O modelo 3D (nuvem fictícia) é montado no navegador, em telas-cliente. */
export function relatorio(precos: boolean, extra: Partial<typeof DEFAULT_SHARE> = {}) {
  const { dx, text, options } = laudoExemplo(precos, extra);
  const c = comparison();
  const plane = { origin: [0, -0.3, 0], normal: [0, -1, 0], up: [0, 0, 1] };
  return buildReport({
    site: sites[0]!, office: org, dx: { ...dx, vistas: dx.vistas.map((v) => (v.id === VISTA ? { ...v, plane, outputId: uid(42) } : v)) }, text, options,
    outputs: [{ ...outputs[1]!, format: "xyz", url: "exemplo", bytes: 4_000_000, meta: { viewable: true, upAxis: "z" } }],
    compare: { before: { ...c.a, label: "Vistoria de junho", damages: c.damagesA }, after: { ...c.b, label: "Vistoria de dezembro", damages: c.damagesB }, matrix: c.alignment.matrix },
  });
}
export const share = (ativo: boolean) => (ativo ? { ...DEFAULT_SHARE, token: "exemplo", expiresAt: null, views: 3, lastViewedAt: dia("2026-12-29") } : null);
