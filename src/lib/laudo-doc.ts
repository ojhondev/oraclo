/**
 * Estrutura do documento técnico, comum à página interativa e ao PDF: seções numeradas na mesma ordem, plano de
 * ação, recorte da foto de cada dano e a conferência antes de entregar. Funções puras.
 */
import type { Pt } from "@/lib/geometry";
import type { LaudoText } from "@/lib/laudo-text";

/** Estado geral de conservação: escolha do profissional, nunca calculada. */
export const CONSERVATION = {
  bom: { name: "Bom", hint: "Sem danos relevantes; manter a rotina de manutenção.", color: "#2e7d4f" },
  regular: { name: "Regular", hint: "Danos localizados, com reparo programável.", color: "#b07a00" },
  ruim: { name: "Ruim", hint: "Danos generalizados ou em progressão; pede intervenção.", color: "#c2500a" },
  critico: { name: "Crítico", hint: "Há risco ou perda em curso; pede ação imediata.", color: "#b3261e" },
} as const;
export type Conservation = keyof typeof CONSERVATION;
export const conservationOf = (v: string) => (v in CONSERVATION ? CONSERVATION[v as Conservation] : null);

export const DEFAULT_ACCENT = "#201515";
export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v);
export const accentOf = (v: string) => (isHex(v) ? v.toLowerCase() : DEFAULT_ACCENT);
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Cor do texto sobre a cor do escritório: a de maior contraste. */
export const inkOn = (hex: string) => (1.05 / (lum(hex) + 0.05) >= (lum(hex) + 0.05) / 0.05 ? "#ffffff" : "#000000");
/** A cor do escritório como texto sobre branco, ou preto se ela for clara demais para ler. */
export const accentText = (hex: string) => (1.05 / (lum(hex) + 0.05) >= 4.5 ? hex : DEFAULT_ACCENT);

export type DocSection = { id: string; n: number; title: string; body?: string };

/** Seções presentes neste laudo, já numeradas. O que não foi preenchido não aparece (nem conta). */
export function docSections(t: LaudoText, has: { views: boolean; damages: boolean; budget: boolean }): DocSection[] {
  const list: (false | "" | Omit<DocSection, "n">)[] = [
    { id: "identificacao", title: "Identificação" },
    t.scope && { id: "objeto", title: "Objeto e finalidade" },
    { id: "vistoria", title: "Vistoria e metodologia" },
    { id: "diagnostico", title: "Diagnóstico" },
    has.views && { id: "mapa", title: "Mapa de danos" },
    has.damages && { id: "fichas", title: "Registro dos danos" },
    has.damages && { id: "plano", title: "Plano de ação" },
    has.budget && { id: "custos", title: "Custos estimados" },
    t.maintenance && { id: "manutencao", title: "Uso e manutenção" },
    ...t.extras.filter((e) => e.title.trim() && e.body.trim()).map((e, i) => ({ id: `extra-${i + 1}`, title: e.title.trim(), body: e.body })),
    t.conclusion && { id: "conclusao", title: "Conclusão" },
    t.limitations && { id: "ressalvas", title: "Ressalvas e limitações" },
    { id: "responsavel", title: "Responsabilidade técnica" },
  ];
  return list.filter((s) => !!s).map((s, i) => ({ ...s, n: i + 1 }));
}

/**
 * Código de cada dano, único no laudo inteiro. Com mais de uma vista, leva o número dela na frente (V2-BIO-1): dois
 * danos nunca podem ter o mesmo código num documento.
 */
export function damageTags(views: { id: string }[], damages: { id: string; orthophotoId: string | null; type: { code: string } }[]) {
  const tags = new Map<string, string>();
  views.forEach((v, vi) => damages.filter((d) => d.orthophotoId === v.id).forEach((d, i) => tags.set(d.id, `${tagPrefix(views, vi)}${d.type.code}-${i + 1}`)));
  return tags;
}
export const tagPrefix = (views: { id: string }[], i: number) => (views.length > 1 ? `V${i + 1}-` : "");

export type PlanRow = { level: number; action: string; tags: string[]; areaM2: number; lengthM: number; count: number };
/** Plano de ação: junta os danos com a mesma prioridade e a mesma recomendação. */
export function actionPlan(damages: { tag: string; level: number; name: string; recommendation: string | null; areaM2: number | null; lengthM: number | null }[]): PlanRow[] {
  const rows = new Map<string, PlanRow>();
  for (const d of damages) {
    const action = d.recommendation?.trim() || `Definir o tratamento: ${d.name}`;
    const key = `${d.level}|${action}`;
    const r = rows.get(key) ?? { level: d.level, action, tags: [], areaM2: 0, lengthM: 0, count: 0 };
    r.tags.push(d.tag);
    r.count++;
    r.areaM2 += d.areaM2 ?? 0;
    r.lengthM += d.lengthM ?? 0;
    rows.set(key, r);
  }
  return [...rows.values()].sort((a, b) => a.level - b.level || b.count - a.count);
}

/** Recorte da vista em volta do dano, com folga para entender o lugar, sem sair da imagem. */
export function cropOf(points: Pt[], W: number, H: number, aspect = 4 / 3) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = points.length ? [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] : [0, W, 0, H];
  let w = Math.max((x1 - x0) * 1.7, (y1 - y0) * 1.7 * aspect, Math.min(W, H) * 0.24);
  w = Math.min(w, W, H * aspect);
  const h = w / aspect;
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
  return { x: clamp((x0 + x1) / 2 - w / 2, W - w), y: clamp((y0 + y1) / 2 - h / 2, H - h), w, h };
}

export type Pending = { id: string; label: string };
/** O que ainda falta para o laudo sair com peso de documento. Avisa, não bloqueia: a decisão é de quem assina. */
export function laudoPending(t: LaudoText, damages: { cause: string | null; recommendation: string | null }[]): Pending[] {
  const sem = (k: "cause" | "recommendation") => damages.filter((d) => !d[k]?.trim()).length;
  const n = { cause: sem("cause"), recommendation: sem("recommendation") };
  const list: (false | Pending)[] = [
    !t.docNumber && { id: "docNumber", label: "Número do laudo" },
    !t.issueDate && { id: "issueDate", label: "Data de emissão" },
    !t.clientName && { id: "clientName", label: "Nome do contratante" },
    !t.scope && { id: "scope", label: "Objeto e finalidade" },
    !t.conditions && { id: "conditions", label: "Condições da vistoria" },
    !t.conservation && { id: "conservation", label: "Estado geral de conservação" },
    !t.conclusion && { id: "conclusion", label: "Conclusão" },
    !t.limitations && { id: "limitations", label: "Ressalvas e limitações" },
    !t.signerRegistry && { id: "signerRegistry", label: "Registro no CREA ou CAU" },
    !t.artRrt && { id: "artRrt", label: "Número da ART ou RRT" },
    n.cause > 0 && { id: "danos-causa", label: `${n.cause} ${n.cause === 1 ? "dano sem causa provável" : "danos sem causa provável"}` },
    n.recommendation > 0 && { id: "danos-recomendacao", label: `${n.recommendation} ${n.recommendation === 1 ? "dano só com a recomendação padrão" : "danos só com a recomendação padrão"}` },
  ];
  return list.filter((x) => !!x);
}
