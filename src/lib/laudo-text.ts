/**
 * Texto do laudo — funções puras (sem banco nem PDF). O laudo tem um texto padrão gerado a partir do
 * diagnóstico; o rascunho do profissional guarda só o que ele alterou, de modo que melhorias no texto
 * padrão continuam valendo para os campos que ele não mexeu.
 */
import { z } from "zod";
import { fmtArea, fmtLength } from "@/lib/geometry";
import { fmtMoney } from "@/lib/pricing";

export const LAUDO_TITLE = "Laudo de estado de conservação";

/** Campos de texto livre editáveis (cada um com o seu limite de tamanho). */
export const TEXT_FIELDS = {
  title: 140,
  scope: 4000,
  methodology: 8000,
  summary: 4000,
  conclusion: 8000,
  limitations: 4000,
  signerName: 120,
  signerRole: 80,
  signerRegistry: 80,
  artRrt: 80,
  // documento
  docNumber: 40,
  revision: 10,
  issueDate: 10,
  /** Cor do escritório no laudo (#rrggbb). */
  accent: 7,
  // contratante
  clientName: 160,
  clientDocument: 40,
  clientContact: 200,
  companions: 400,
  // conteúdo técnico
  building: 4000,
  history: 4000,
  documents: 4000,
  conditions: 2000,
  equipment: 2000,
  references: 3000,
  /** bom · regular · ruim · critico: escolha do profissional. */
  conservation: 10,
  maintenance: 4000,
  // prazo de cada prioridade
  deadline1: 60,
  deadline2: 60,
  deadline3: 60,
  deadline4: 60,
  team: 1000,
  revisions: 2000,
} as const;
/** Seções livres que o escritório acrescenta ao laudo. */
export const MAX_EXTRAS = 6;
export type ExtraSection = { title: string; body: string };
export type TextField = keyof typeof TEXT_FIELDS;

const text = (max: number) => z.string().max(max).optional();

export const laudoDraftSchema = z.object({
  ...(Object.fromEntries(Object.entries(TEXT_FIELDS).map(([k, max]) => [k, text(max)])) as Record<TextField, ReturnType<typeof text>>),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  conservation: z.enum(["bom", "regular", "ruim", "critico"]).optional(),
  extras: z.array(z.object({ title: z.string().max(100), body: z.string().max(6000) })).max(MAX_EXTRAS).optional(),
  /** false = o laudo sai sem a seção de orçamento. Padrão: incluir. */
  includeBudget: z.boolean().optional(),
});
export type LaudoDraft = z.infer<typeof laudoDraftSchema>;

export const FIELD_KEYS = Object.keys(TEXT_FIELDS) as TextField[];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function defaultMethodology() {
  return [
    "Inspeção visual do imóvel com registro fotográfico. As fachadas foram fotografadas e retificadas: correção de " +
      "perspectiva por homografia ajustada por mínimos quadrados a pontos de controle medidos em campo, com correção da " +
      "distorção radial da lente quando indicada, gerando imagens ortogonais em escala conhecida. A precisão de cada vista " +
      "é estimada com 95% de confiança e, quando há medidas de conferência, verificada contra distâncias medidas com trena. " +
      "Os danos foram apontados sobre essas vistas como pontos, linhas ou áreas e classificados segundo biblioteca " +
      "padronizada; áreas e extensões foram calculadas a partir da escala de cada vista.",
    "A priorização usa a matriz GUT: Gravidade (baixa = 2, média = 3, alta = 4, crítica = 5) × Urgência (1 a 5) × " +
      "Tendência (1 a 5). Faixas: GUT a partir de 64, prioridade 1 (imediata); de 27 a 63, prioridade 2 (curto prazo); " +
      "de 12 a 26, prioridade 3 (médio prazo); abaixo de 12, prioridade 4 (monitorar).",
    "O orçamento é estimativo: quantidade medida de cada dano × preço unitário de tratamento da tabela do escritório. " +
      "Não inclui andaimes, canteiro, BDI, impostos nem serviços não visíveis na inspeção.",
  ].join("\n\n");
}

export type SummaryFacts = { damages: number; vistas: number; areaM2: number; cracksM: number; urgent: number; totalCents: number; missing: number };

export function defaultSummary(k: SummaryFacts, includeBudget = true) {
  const sums = [k.areaM2 > 0 && `${fmtArea(k.areaM2)} de área afetada`, k.cracksM > 0 && `${fmtLength(k.cracksM)} de fissuras e elementos lineares`].filter(Boolean);
  return (
    `Foram apontados ${plural(k.damages, "dano", "danos")} em ${plural(k.vistas, "vista", "vistas")}${sums.length ? `, somando ${sums.join(" e ")}` : ""}. ` +
    (k.urgent ? `${plural(k.urgent, "dano exige", "danos exigem")} ação imediata (prioridade 1).` : "Nenhum dano exige ação imediata.") +
    (includeBudget
      ? ` O tratamento completo está estimado em ${fmtMoney(k.totalCents)}` + (k.missing ? `, sem contar ${k.missing} dano(s) em vistas sem escala.` : ".")
      : "")
  );
}

export type LaudoBase = {
  summaryFacts: SummaryFacts;
  author: { name: string; professionalId: string | null };
};

/** Valores padrão de cada campo de texto. Escopo, conclusões e ressalvas começam vazios (seções omitidas). */
export function laudoDefaults(base: LaudoBase, includeBudget = true): Record<TextField, string> {
  return {
    title: LAUDO_TITLE,
    scope: "",
    methodology: defaultMethodology(),
    summary: defaultSummary(base.summaryFacts, includeBudget),
    conclusion: "",
    limitations: "",
    signerName: base.author.name,
    signerRole: "Responsável técnico",
    signerRegistry: base.author.professionalId ?? "",
    artRrt: "",
    docNumber: "",
    revision: "00",
    issueDate: "",
    accent: "#201515",
    clientName: "",
    clientDocument: "",
    clientContact: "",
    companions: "",
    building: "",
    history: "",
    documents: "",
    conditions: "",
    equipment: "",
    references: "",
    conservation: "",
    maintenance: "",
    deadline1: "Imediato",
    deadline2: "Curto prazo",
    deadline3: "Médio prazo",
    deadline4: "Acompanhar nas próximas vistorias",
    team: "",
    revisions: "",
  };
}

export type LaudoText = Record<TextField, string> & { includeBudget: boolean; extras: ExtraSection[] };

/** Texto final do laudo: o rascunho (quando preenchido) vale mais que o padrão. */
export function resolveLaudo(draft: LaudoDraft | null | undefined, base: LaudoBase): LaudoText {
  const includeBudget = draft?.includeBudget !== false;
  const def = laudoDefaults(base, includeBudget);
  const out = { ...def } as Record<TextField, string>;
  for (const k of FIELD_KEYS) {
    const v = draft?.[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim();
  }
  return { ...out, includeBudget, extras: draft?.extras ?? [] };
}

/**
 * Do formulário para o rascunho: guarda só o que difere do padrão. Campo apagado de propósito (vazio) em
 * escopo, conclusões e ressalvas volta ao padrão (vazio); nos demais, vazio também volta ao padrão.
 */
export function toDraft(values: Record<TextField, string> & { includeBudget: boolean; extras?: ExtraSection[] }, defaults: Record<TextField, string>): LaudoDraft {
  const draft: Partial<Record<TextField, string>> & Omit<LaudoDraft, TextField> = {};
  for (const k of FIELD_KEYS) {
    const v = values[k].trim();
    if (v && v !== defaults[k].trim()) draft[k] = v;
  }
  if (!values.includeBudget) draft.includeBudget = false;
  const extras = (values.extras ?? []).map((e) => ({ title: e.title.trim(), body: e.body.trim() })).filter((e) => e.title || e.body);
  if (extras.length) draft.extras = extras;
  return draft as LaudoDraft;
}

/** Parágrafos de um texto: linha em branco separa; quebra simples vira espaço. */
export function paragraphs(t: string) {
  return t
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);
}

/** Lista de um texto: um item por linha. */
export const lines = (t: string) => t.split(/\r?\n/).map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean);

/** Campos que costumam se repetir entre laudos do mesmo escritório ("usar os textos do último laudo"). */
export const REUSABLE: TextField[] = ["accent", "methodology", "equipment", "references", "limitations", "signerRole", "team", "deadline1", "deadline2", "deadline3", "deadline4"];

/** Chave do rascunho: o laudo de uma vistoria ou o de todas ("all"). */
export const campaignKey = (campaignId: string | null | undefined) => (campaignId ? campaignId : "all");

/** Rastreabilidade da IA (automática, não editável): quanto veio dela e que tudo foi validado. Nulo se não houve IA. */
export function aiStatement(damages: { source?: "manual" | "ia_contorno" | "ia_deteccao" | null; aiDetector?: string | null }[]) {
  const n = { manual: 0, ia_contorno: 0, ia_deteccao: 0 };
  for (const d of damages) n[d.source ?? "manual"]++;
  if (!n.ia_contorno && !n.ia_deteccao) return null;
  const parts = [
    n.ia_deteccao > 0 && `${n.ia_deteccao} ${n.ia_deteccao === 1 ? "foi sugerido" : "foram sugeridos"} pela detecção automática`,
    n.ia_contorno > 0 && `${n.ia_contorno} ${n.ia_contorno === 1 ? "foi contornado" : "foram contornados"} com apoio da IA`,
  ].filter(Boolean);
  const engines = [...new Set(damages.map((d) => d.aiDetector).filter(Boolean))].join(", ");
  return `Uso de inteligência artificial: dos ${damages.length} danos deste laudo, ${parts.join(" e ")}${engines ? ` (motor de detecção ${engines}, visão computacional executada localmente)` : ""}. Cada sugestão foi revisada individualmente e validada pelo profissional responsável, que pode ter corrigido a classe e o contorno. A IA mapeia apenas o que é visível na imagem e não substitui ensaios, prospecções nem análise estrutural.`;
}
