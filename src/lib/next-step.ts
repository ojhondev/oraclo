/**
 * Jornada do projeto (decisão de produto de 2026-12-08): nenhuma função some, cada uma aparece no
 * momento certo. Levantamento → modelo 3D e nuvem → vista retificada → mapa de danos → orçamento e
 * prioridades → laudo → desenho técnico (RayCAD) → nova vistoria (e o ciclo recomeça com o "antes").
 * A tela do projeto mostra as 8 etapas e um único botão com o próximo passo. Função pura, testada.
 */
export type JourneyId = "levantamento" | "modelo3d" | "vista" | "danos" | "orcamento" | "laudo" | "desenho" | "revistoria";

/**
 * feito · agora (o próximo passo) · depois (ainda não chegou a vez) · opcional (pode pular) ·
 * indisponivel (a entrada não permite: fica acinzentada, com aviso, mas sempre visível).
 */
export type JourneyStatus = "feito" | "agora" | "depois" | "opcional" | "indisponivel";

export type JourneyStep = { id: JourneyId; label: string; status: JourneyStatus; title: string; body: string; flag?: string };

export const JOURNEY_LABELS: { id: JourneyId; label: string }[] = [
  { id: "levantamento", label: "Levantamento" },
  { id: "modelo3d", label: "Modelo 3D e nuvem" },
  { id: "vista", label: "Vista retificada" },
  { id: "danos", label: "Mapa de danos" },
  { id: "orcamento", label: "Orçamento e prioridades" },
  { id: "laudo", label: "Laudo" },
  { id: "desenho", label: "Desenho técnico" },
  { id: "revistoria", label: "Nova vistoria" },
];

/** Aviso da etapa 3D quando só há fotos soltas (decisão do usuário: não esconder a etapa). */
export const NO_3D_FLAG = "Apenas fotos não são suficientes para modelo 3D";

/** Fotos mínimas, com sobreposição, para o motor tentar um modelo 3D. */
export const MIN_PHOTOS_3D = 20;

export type CaptureLike = { mode: string; fileCount: number };

/** A captura serve para gerar modelo 3D? (vídeo, LiDAR, drone, laser ou uma sequência grande de fotos) */
export function canModel(c: CaptureLike) {
  return c.mode !== "fotos" || c.fileCount >= MIN_PHOTOS_3D;
}

export type JourneyInput = {
  /** Capturas do projeto (todas as vistorias). */
  captures: CaptureLike[];
  models: number;
  vistas: number;
  damages: number;
  /** Danos sem custo calculado (sem escala ou sem preço). */
  missingCosts: number;
  /** Já existe laudo começado/gerado para a vistoria. */
  laudo: boolean;
  drawings: number;
  /** Próxima vistoria marcada (ISO), se houver. */
  nextInspection?: string | null;
};

const COPY: Record<JourneyId, { title: string; body: string }> = {
  levantamento: { title: "Comece pelo levantamento", body: "Filme a fachada com o celular, envie fotos ou importe um scan de outro app. O ArchRay mostra o que chegou e o passo seguinte." },
  modelo3d: { title: "Gere o modelo 3D e a nuvem", body: "A captura serve para 3D. Gere o modelo para tirar vistas de qualquer parede, já em escala." },
  vista: { title: "Prepare a vista retificada", body: "Use o modelo 3D ou uma foto de frente com 4 pontos e uma medida real. A imagem sai em escala." },
  danos: { title: "Procure os danos com IA", body: "A IA sugere, você aceita, recusa ou desenha. As áreas são medidas sozinhas." },
  orcamento: { title: "Revise orçamento e prioridades", body: "Os custos saem da tabela de danos e preços do escritório, com GUT para priorizar." },
  laudo: { title: "Gere o laudo", body: "PDF com a marca do escritório e o uso de IA declarado, pronto para a assinatura do responsável técnico." },
  desenho: { title: "Gere o desenho técnico", body: "Abra a vista no RayCAD: janelas e portas em blocos, IA que acha as parecidas e pranchas em PDF ou DXF." },
  revistoria: { title: "Marque a próxima vistoria", body: "Compare com esta na próxima visita para ver o que surgiu, cresceu ou foi tratado." },
};

export function journey(c: JourneyInput): { steps: JourneyStep[]; current: JourneyId; done: number } {
  const hasInput = c.captures.length > 0 || c.vistas > 0;
  const modelable = c.captures.some(canModel);
  const status: Record<JourneyId, JourneyStatus> = {
    levantamento: hasInput ? "feito" : "agora",
    // sem entrada que sirva para 3D, a etapa continua na tela, acinzentada e com aviso
    modelo3d: c.models > 0 ? "feito" : hasInput && !modelable ? "indisponivel" : c.vistas > 0 ? "opcional" : "depois",
    vista: c.vistas > 0 ? "feito" : "depois",
    danos: c.damages > 0 ? "feito" : "depois",
    orcamento: c.damages > 0 && c.missingCosts === 0 ? "feito" : "depois",
    laudo: c.laudo ? "feito" : "depois",
    desenho: c.drawings > 0 ? "feito" : c.vistas > 0 ? "opcional" : "depois",
    revistoria: c.nextInspection ? "feito" : "depois",
  };
  // próximo passo: a primeira etapa obrigatória ainda não feita, na ordem do trabalho
  const order: JourneyId[] = ["levantamento", ...(modelable && c.models === 0 && c.vistas === 0 ? (["modelo3d"] as const) : []), "vista", "danos", "orcamento", "laudo", "desenho", "revistoria"];
  const pending = order.find((id) => status[id] !== "feito");
  // tudo feito (até a próxima vistoria marcada): o ciclo fica na nova vistoria, que segue como feita
  const current = pending ?? "revistoria";
  if (pending) status[pending] = "agora";
  const steps = JOURNEY_LABELS.map(({ id, label }) => ({
    id,
    label,
    status: status[id],
    ...COPY[id],
    ...(status[id] === "indisponivel" ? { flag: NO_3D_FLAG } : {}),
  }));
  return { steps, current, done: steps.filter((s) => s.status === "feito").length };
}

/** Data (AAAA-MM-DD) a `months` meses de `fromISO`, no último dia do mês quando ele não existe (31/01 + 1 → 28/02). */
export function addMonthsISO(fromISO: string, months: number): string {
  const [y, m, d] = fromISO.slice(0, 10).split("-").map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

/** Situação da próxima vistoria em relação a hoje: atrasada, perto (até 30 dias) ou marcada. */
export function inspectionState(nextISO: string | null | undefined, todayISO: string): { kind: "nenhuma" | "atrasada" | "perto" | "marcada"; days: number } {
  if (!nextISO) return { kind: "nenhuma", days: 0 };
  const days = Math.round((Date.parse(nextISO.slice(0, 10)) - Date.parse(todayISO.slice(0, 10))) / 86_400_000);
  return { kind: days < 0 ? "atrasada" : days <= 30 ? "perto" : "marcada", days };
}
