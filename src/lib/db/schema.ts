import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  bigint,
  real,
  boolean,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import type { LaudoDraft } from "@/lib/laudo-text";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/* ───────────────────────── Conta ───────────────────────── */

export const roleEnum = pgEnum("role", ["admin", "tecnico", "campo", "leitor"]);
export type Role = (typeof roleEnum.enumValues)[number];

/** Papel na operação do ArchRay (fora das organizações clientes). */
export const platformRoleEnum = pgEnum("platform_role", ["operador", "parceiro"]);
export type PlatformRole = (typeof platformRoleEnum.enumValues)[number];

export const organizations = pgTable("organizations", {
  id: id(),
  name: text("name").notNull(),
  plan: text("plan").notNull().default("ateliê"),
  /** Autoriza o ArchRay a usar os danos revisados (imagens + contornos) para treinar a IA de detecção. */
  trainingConsent: boolean("training_consent").notNull().default(false),
  trainingConsentAt: timestamp("training_consent_at", { withTimezone: true }),
  /** Marca e dados do escritório que saem no laudo (quem assina é o escritório do cliente, não o ArchRay). */
  logoUrl: text("logo_url"),
  legalName: text("legal_name"),
  /** CNPJ ou CPF. */
  document: text("document"),
  /** Registro da empresa no CREA/CAU. */
  registry: text("registry"),
  /** Telefone, e-mail, site e endereço numa linha. */
  contact: text("contact"),
  createdAt: createdAt(),
});

export const users = pgTable("users", {
  id: id(),
  orgId: uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("tecnico"),
  /** Papel na operação do ArchRay (equipe interna ou parceiro modelador). */
  platformRole: platformRoleEnum("platform_role"),
  /** Registro profissional (CAU/CREA) — vai no carimbo das pranchas. */
  professionalId: text("professional_id"),
  /** Quando concluiu (ou pulou) o tour guiado do primeiro acesso. */
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("users_email_idx").on(t.email)]);

/* ───────────────────────── Projetos ───────────────────────── */

export const siteKindEnum = pgEnum("site_kind", [
  "residencial", "comercial", "corporativo", "industrial", "institucional", "infraestrutura", "patrimonio", "outro",
  // valores antigos (foco inicial em patrimônio) — mantidos para os dados existentes
  "igreja", "capela", "convento", "casarao", "edificio_publico", "conjunto", "monumento",
]);
export const protectionEnum = pgEnum("protection_level", [
  "federal", "estadual", "municipal", "em_estudo", "nenhuma",
]);

/** Projeto: a edificação, obra ou instalação levantada (residência, loja, galpão, igreja…). */
export const sites = pgTable("sites", {
  id: id(),
  orgId: uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  kind: siteKindEnum("kind").notNull().default("outro"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  lat: real("lat"),
  lng: real("lng"),
  protection: protectionEnum("protection").notNull().default("nenhuma"),
  /** Órgão de proteção (IPHAN, CONDEPHAAT, IEPHA, INEPAC, IPAC…). */
  protectionBody: text("protection_body"),
  processNumber: text("process_number"),
  period: text("period"),
  description: text("description"),
  /** Projeto de demonstração do tour guiado (caso Carmo): pode ser apagado e recriado a qualquer momento. */
  isDemo: boolean("is_demo").notNull().default(false),
  /** Próxima vistoria marcada (fecha o ciclo da jornada: comparar com a atual). */
  nextInspectionAt: date("next_inspection_at"),
  /** Periodicidade sugerida em meses (para remarcar sozinho a partir da última vistoria). */
  inspectionIntervalMonths: integer("inspection_interval_months"),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sites_org_idx").on(t.orgId)]);

export const elementKindEnum = pgEnum("element_kind", [
  "fachada", "pavimento", "interior", "cobertura", "estrutura", "torre", "elemento_artistico", "terreno", "outro",
]);

/** Área do projeto: fachada, pavimento, ambiente, cobertura, estrutura… */
export const elements = pgTable("elements", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  kind: elementKindEnum("kind").notNull().default("fachada"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index("elements_site_idx").on(t.siteId)]);

/* ───────────────────────── Captura ───────────────────────── */

export const purposeEnum = pgEnum("campaign_purpose", ["levantamento", "monitoramento", "obra", "outro"]);

/** Ida a campo em uma data — agrupa as capturas daquele dia/objetivo. */
export const campaigns = pgTable("campaigns", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  purpose: purposeEnum("purpose").notNull().default("levantamento"),
  date: date("date").notNull(),
  notes: text("notes"),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("campaigns_site_idx").on(t.siteId)]);

export const captureModeEnum = pgEnum("capture_mode", ["fotos", "video", "lidar", "drone", "laser"]);
export const captureStatusEnum = pgEnum("capture_status", [
  "rascunho", "enviando", "na_fila", "processando", "concluida", "falhou",
]);
export type CaptureStatus = (typeof captureStatusEnum.enumValues)[number];

export const captures = pgTable("captures", {
  id: id(),
  campaignId: uuid("campaign_id").notNull().references(() => campaigns.id, { onDelete: "cascade" }),
  elementId: uuid("element_id").references(() => elements.id, { onDelete: "set null" }),
  mode: captureModeEnum("mode").notNull().default("fotos"),
  status: captureStatusEnum("status").notNull().default("rascunho"),
  device: text("device"),
  fileCount: integer("file_count").notNull().default(0),
  totalBytes: bigint("total_bytes", { mode: "number" }).notNull().default(0),
  /** Itens do roteiro de campo marcados (alvos posicionados, luz, etc.). */
  checklist: jsonb("checklist").$type<Record<string, boolean>>(),
  notes: text("notes"),
  /** Quando a equipe de campo concluiu e mandou para processamento. */
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("captures_campaign_idx").on(t.campaignId)]);

export const fileKindEnum = pgEnum("file_kind", ["foto", "video", "nuvem", "pontos_gnss", "outro"]);

/** Arquivo bruto enviado (no R2; aqui só metadados). */
export const captureFiles = pgTable("capture_files", {
  id: id(),
  captureId: uuid("capture_id").notNull().references(() => captures.id, { onDelete: "cascade" }),
  kind: fileKindEnum("kind").notNull().default("foto"),
  storageKey: text("storage_key").notNull(),
  filename: text("filename").notNull(),
  bytes: bigint("bytes", { mode: "number" }).notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  /** Nota de nitidez 0–1 calculada no celular/servidor; baixa = descartar. */
  sharpness: real("sharpness"),
  url: text("url"),
  contentType: text("content_type"),
  /** Volta do roteiro: 1 = de longe (conjunto), 2 = de perto (detalhes). */
  pass: integer("pass"),
  /** Id gerado no celular — evita registrar a mesma foto duas vezes ao retomar o envio. */
  clientId: text("client_id"),
  takenAt: timestamp("taken_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("capture_files_capture_idx").on(t.captureId), uniqueIndex("capture_files_client_idx").on(t.captureId, t.clientId)]);

/** Medida de trena entre dois alvos — dá escala e mede o erro do modelo. */
export const controlDistances = pgTable("control_distances", {
  id: id(),
  captureId: uuid("capture_id").notNull().references(() => captures.id, { onDelete: "cascade" }),
  targetA: text("target_a").notNull(),
  targetB: text("target_b").notNull(),
  measuredMm: integer("measured_mm").notNull(),
  /** Preenchidos pelo processamento. */
  modelMm: integer("model_mm"),
  residualMm: integer("residual_mm"),
});

/* ───────────────────────── Processamento ───────────────────────── */

export const jobStageEnum = pgEnum("job_stage", [
  "triagem", "alinhamento", "escala", "nuvem_densa", "malha", "splat", "otimizacao", "concluido",
]);
export const jobStatusEnum = pgEnum("job_status", ["na_fila", "rodando", "concluido", "falhou"]);

export const processingJobs = pgTable("processing_jobs", {
  id: id(),
  captureId: uuid("capture_id").notNull().references(() => captures.id, { onDelete: "cascade" }),
  stage: jobStageEnum("stage").notNull().default("triagem"),
  status: jobStatusEnum("status").notNull().default("na_fila"),
  /** "rapido" (padrão) ou "alta": a alta leva bem mais tempo e gera uma nuvem mais densa. */
  quality: text("quality").notNull().default("rapido"),
  /** Quando preenchido, o trabalho só prepara essa nuvem para o navegador (sem reprocessar a captura). */
  outputId: uuid("output_id").references((): AnyPgColumn => outputs.id, { onDelete: "cascade" }),
  progress: integer("progress").notNull().default(0),
  gpuSeconds: integer("gpu_seconds").notNull().default(0),
  costCents: integer("cost_cents").notNull().default(0),
  error: text("error"),
  log: text("log"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: createdAt(),
});

/** Sinal de vida do programa do motor no computador do Estúdio: mostra se a fila está sendo atendida. */
export const motorHeartbeat = pgTable("motor_heartbeat", {
  id: text("id").primaryKey(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
});

export const outputKindEnum = pgEnum("output_kind", ["nuvem", "malha", "splat", "ortofoto", "dxf", "pdf"]);

/** Produto gerado ou importado (nuvem E57/LAS/COPC, malha GLB, DXF, PDF…). */
export const outputs = pgTable("outputs", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  captureId: uuid("capture_id").references(() => captures.id, { onDelete: "set null" }),
  kind: outputKindEnum("kind").notNull(),
  format: text("format").notNull(),
  name: text("name").notNull(),
  storageKey: text("storage_key").notNull(),
  url: text("url"),
  bytes: bigint("bytes", { mode: "number" }).notNull().default(0),
  pointCount: bigint("point_count", { mode: "number" }),
  /** Sistema de coordenadas (EPSG), ex.: 31983 = SIRGAS 2000 / UTM 23S. */
  epsg: integer("epsg"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  createdAt: createdAt(),
}, (t) => [index("outputs_site_idx").on(t.siteId)]);

export const qualityReports = pgTable("quality_reports", {
  id: id(),
  captureId: uuid("capture_id").notNull().references(() => captures.id, { onDelete: "cascade" }),
  photosUsed: integer("photos_used").notNull().default(0),
  photosDiscarded: integer("photos_discarded").notNull().default(0),
  reprojectionErrorPx: real("reprojection_error_px"),
  rmsResidualMm: real("rms_residual_mm"),
  maxResidualMm: real("max_residual_mm"),
  /** Selo "apto para levantamento cadastral" (erro ≤ 30 mm). */
  approved: boolean("approved").notNull().default(false),
  createdAt: createdAt(),
});

/* ───────────────────────── Ortofotos e danos ───────────────────────── */

/** Tipo da vista: a imagem-base em escala onde os danos são apontados. */
export const vistaKindEnum = pgEnum("vista_kind", ["fachada", "planta", "imagem", "modelo_3d"]);
export type VistaKind = (typeof vistaKindEnum.enumValues)[number];

/** Vista do imóvel (fachada retificada, planta, imagem em escala ou ortofoto de modelo 3D). */
export const orthophotos = pgTable("orthophotos", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  /** Vistoria (campanha) em que a vista foi feita. */
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "set null" }),
  kind: vistaKindEnum("kind").notNull().default("imagem"),
  /** Foto original e os 4 cantos usados na retificação (fachada). */
  sourceUrl: text("source_url"),
  /** Parâmetros da retificação (v2: mínimos quadrados, lente, conferências, recorte e precisão). */
  rectification: jsonb("rectification").$type<{
    corners: [number, number][];
    widthM: number;
    heightM: number;
    srcW: number;
    srcH: number;
    version?: number;
    controls?: { img: [number, number]; plane: [number, number] }[];
    checks?: { a: [number, number]; b: [number, number]; meters: number; measured: number }[];
    lens?: { k1: number; k2?: number; cx: number; cy: number; norm: number; lines: number; rmsBefore: number; rmsAfter: number } | null;
    extent?: number[];
    residualRmsMm?: number | null;
    checkRmsMm?: number | null;
    precisionMm?: number;
  }>(),
  elementId: uuid("element_id").references(() => elements.id, { onDelete: "set null" }),
  outputId: uuid("output_id").references(() => outputs.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  /** Plano de projeção no sistema do modelo: origem, normal e eixo "para cima". */
  plane: jsonb("plane").$type<{ origin: number[]; normal: number[]; up: number[] }>(),
  /** Escala da imagem. Nulo = ainda não calibrada (sem áreas/comprimentos). */
  mmPerPixel: real("mm_per_pixel"),
  /** Calibração feita no editor: dois pontos (px) e a distância real entre eles. */
  calibration: jsonb("calibration").$type<{ a: [number, number]; b: [number, number]; meters: number }>(),
  widthPx: integer("width_px").notNull(),
  heightPx: integer("height_px").notNull(),
  /** Imagem (JPG/PNG) no object storage. */
  url: text("url").notNull(),
  storageKey: text("storage_key"),
  contentType: text("content_type").notNull().default("image/jpeg"),
  /**
   * Mapeamento completo: o profissional atesta que todos os danos visíveis da vista estão
   * marcados. Só essas vistas ensinam ao modelo que o que não foi marcado é parede sã.
   */
  mappingCompleteBy: uuid("mapping_complete_by").references(() => users.id, { onDelete: "set null" }),
  mappingCompleteAt: timestamp("mapping_complete_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("orthophotos_site_idx").on(t.siteId)]);

export const geometryKindEnum = pgEnum("geometry_kind", ["area", "linha", "ponto"]);
export type GeometryKind = (typeof geometryKindEnum.enumValues)[number];

/** Biblioteca de danos. orgId nulo = padrão do ArchRay; com orgId = personalizado. */
export const damageTypes = pgTable("damage_types", {
  id: id(),
  orgId: uuid("org_id").references(() => organizations.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  color: text("color").notNull(),
  /** Hachura usada na prancha e na camada DXF. */
  pattern: text("pattern").notNull().default("solido"),
  geometry: geometryKindEnum("geometry").notNull().default("area"),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
}, (t) => [index("damage_types_org_idx").on(t.orgId)]);

export const severityEnum = pgEnum("severity", ["baixa", "media", "alta", "critica"]);

/** De onde veio o desenho do dano: à mão, contorno IA (clique do usuário) ou detecção automática aceita. */
export const damageSourceEnum = pgEnum("damage_source", ["manual", "ia_contorno", "ia_deteccao"]);
export type DamageSource = (typeof damageSourceEnum.enumValues)[number];

export const damages = pgTable("damages", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  orthophotoId: uuid("orthophoto_id").references(() => orthophotos.id, { onDelete: "cascade" }),
  elementId: uuid("element_id").references(() => elements.id, { onDelete: "set null" }),
  typeId: uuid("type_id").notNull().references(() => damageTypes.id, { onDelete: "restrict" }),
  /** Coordenadas em pixels da ortofoto ([x,y][]); ponto 3D opcional no modelo. */
  geometry: jsonb("geometry").$type<{ points: [number, number][]; point3d?: [number, number, number] }>(),
  severity: severityEnum("severity").notNull().default("media"),
  /** Matriz GUT: urgência e tendência de 1 a 5 (a gravidade vem de severity). */
  urgency: integer("urgency").notNull().default(3),
  trend: integer("trend").notNull().default(3),
  areaM2: real("area_m2"),
  lengthM: real("length_m"),
  cause: text("cause"),
  recommendation: text("recommendation"),
  notes: text("notes"),
  source: damageSourceEnum("source").notNull().default("manual"),
  /** Confiança da IA (0–1) quando o desenho veio dela; estimativa do detector, não precisão medida. */
  aiConfidence: real("ai_confidence"),
  /** Motor que sugeriu o dano (ex.: "cv-2"), para a rastreabilidade do laudo. */
  aiDetector: text("ai_detector"),
  /** Profissional que validou o dano (humano no circuito: nada da IA entra sem revisão). */
  reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("damages_site_idx").on(t.siteId)]);

/**
 * Alinhamento entre duas vistas do mesmo trecho (ex.: a fachada em 2010 e em 2021), para comparar
 * vistorias. Pares de pontos homólogos marcados pelo usuário → transformação "depois → antes"
 * (homografia 3×3 em linha, pixels da vista B → pixels da vista A).
 */
export const vistaAlignments = pgTable("vista_alignments", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  /** Vista de referência (antes). */
  aId: uuid("a_id").notNull().references(() => orthophotos.id, { onDelete: "cascade" }),
  /** Vista comparada (depois). */
  bId: uuid("b_id").notNull().references(() => orthophotos.id, { onDelete: "cascade" }),
  pairs: jsonb("pairs").$type<{ a: [number, number]; b: [number, number] }[]>().notNull(),
  matrix: jsonb("matrix").$type<number[]>().notNull(),
  /** Erro médio dos pares depois do ajuste, em pixels da vista A. */
  rmsPx: real("rms_px"),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("vista_alignments_pair_idx").on(t.aId, t.bId)]);

export const suggestionStatusEnum = pgEnum("suggestion_status", ["pendente", "aceita", "rejeitada"]);

/**
 * Sugestões da detecção automática. Não são danos: só viram dano quando o profissional aceita.
 * As rejeitadas ficam guardadas como exemplo negativo para treinar a IA.
 */
export const damageSuggestions = pgTable("damage_suggestions", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  orthophotoId: uuid("orthophoto_id").notNull().references(() => orthophotos.id, { onDelete: "cascade" }),
  typeId: uuid("type_id").notNull().references(() => damageTypes.id, { onDelete: "cascade" }),
  geometry: jsonb("geometry").$type<{ points: [number, number][] }>().notNull(),
  confidence: real("confidence").notNull(),
  /** Detector e versão (ex.: "cv-2:fissura"). */
  detector: text("detector").notNull(),
  /** Por que o motor sugeriu (medidas do desvio), mostrado na revisão. */
  reason: text("reason"),
  status: suggestionStatusEnum("status").notNull().default("pendente"),
  damageId: uuid("damage_id").references(() => damages.id, { onDelete: "set null" }),
  reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("damage_suggestions_ortho_idx").on(t.orthophotoId)]);

/** Rascunho do laudo (texto editado pelo profissional) de um projeto, por vistoria ("all" = todas). */
export const reportDrafts = pgTable("report_drafts", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  campaignKey: text("campaign_key").notNull().default("all"),
  content: jsonb("content").$type<LaudoDraft>().notNull(),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("report_drafts_site_campaign_idx").on(t.siteId, t.campaignKey)]);

/**
 * Laudo interativo: link privado que o cliente do escritório abre sem login. Um por projeto e vistoria
 * ("all" = todas). O token fica guardado para o escritório copiar o link de novo; trocar o link gera outro token.
 */
export const reportShares = pgTable("report_shares", {
  id: id(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  campaignKey: text("campaign_key").notNull().default("all"),
  token: text("token").notNull(),
  /** Preço nasce oculto: o cliente só vê se o escritório ligar. */
  showPrices: boolean("show_prices").notNull().default(false),
  show3d: boolean("show_3d").notNull().default(true),
  showCompare: boolean("show_compare").notNull().default(true),
  showPdf: boolean("show_pdf").notNull().default(true),
  /** Nulo = sem prazo. */
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  views: integer("views").notNull().default(0),
  lastViewedAt: timestamp("last_viewed_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("report_shares_site_campaign_idx").on(t.siteId, t.campaignKey), uniqueIndex("report_shares_token_idx").on(t.token)]);

/** Unidade de cobrança do tratamento de um dano. */
export const priceUnitEnum = pgEnum("price_unit", ["m2", "m", "un"]);
export type PriceUnit = (typeof priceUnitEnum.enumValues)[number];

/** Preço de tratamento de cada tipo de dano, por organização — base do orçamento automático. */
export const treatmentPrices = pgTable("treatment_prices", {
  id: id(),
  orgId: uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  typeId: uuid("type_id").notNull().references(() => damageTypes.id, { onDelete: "cascade" }),
  treatment: text("treatment"),
  unit: priceUnitEnum("unit").notNull(),
  priceCents: integer("price_cents").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("treatment_prices_org_type_idx").on(t.orgId, t.typeId)]);

/* ───────────────────────── Convites e senhas ───────────────────────── */

/** Convite para entrar numa organização. Guarda só o hash do token enviado no link. */
export const invitations = pgTable("invitations", {
  id: id(),
  orgId: uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: roleEnum("role").notNull().default("tecnico"),
  tokenHash: text("token_hash").notNull(),
  invitedBy: uuid("invited_by").references(() => users.id, { onDelete: "set null" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("invitations_org_idx").on(t.orgId), uniqueIndex("invitations_token_idx").on(t.tokenHash)]);

/** Pedido de redefinição de senha (link de uso único, expira em 1 hora). */
export const passwordResets = pgTable("password_resets", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("password_resets_token_idx").on(t.tokenHash), index("password_resets_user_idx").on(t.userId)]);

/** Pedido de diagnóstico feito pelo site público (serviço do ArchRay / Estúdio Restaura). */
export const leads = pgTable("leads", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  company: text("company"),
  /** Tipo de imóvel / descrição curta. */
  building: text("building"),
  city: text("city"),
  /** Objetivo: restauro, inspeção, retrofit, compra, patrimônio, outro. */
  goal: text("goal"),
  message: text("message"),
  lang: text("lang").notNull().default("pt"),
  /** novo | em_contato | proposta | fechado | descartado */
  status: text("status").notNull().default("novo"),
  createdAt: createdAt(),
}, (t) => [index("leads_created_idx").on(t.createdAt)]);

/** Academy: aulas concluídas por usuário (o conteúdo das aulas fica em src/lib/academy). */
export const academyProgress = pgTable("academy_progress", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: text("lesson_id").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("academy_progress_user_lesson_idx").on(t.userId, t.lessonId)]);

/**
 * Desenhos do RayCAD (laboratório): o documento inteiro em JSON (camadas + entidades, metros).
 * `rev` cresce a cada salvamento (evita sobrescrever uma versão mais nova aberta em outra aba).
 */
export const drawings = pgTable("drawings", {
  id: id(),
  orgId: uuid("org_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  orthophotoId: uuid("orthophoto_id").references(() => orthophotos.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  doc: jsonb("doc").notNull(),
  rev: integer("rev").notNull().default(0),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("drawings_org_idx").on(t.orgId)]);
