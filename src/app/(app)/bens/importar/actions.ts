"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { editors, requireUser } from "@/lib/auth";
import { getSite } from "@/lib/sites";
import { loadDamageTypes } from "@/lib/orthophotos";
import { measure, minPoints, type Pt } from "@/lib/geometry";
import { isStorageUrl } from "@/lib/storage";
import { fmtDate } from "@/lib/format";

/**
 * Importação do pacote .hubscan (ou .archray) (app de campo). O navegador abre o zip e envia as imagens direto ao
 * armazenamento; aqui entram o projeto, as vistas e os danos. As vistas mantêm o id do pacote, então
 * importar o mesmo arquivo de novo (ou retomar depois de uma queda) não duplica nada.
 */

const { sites, orthophotos, campaigns, damages, damageSuggestions } = schema;
const uuid = z.string().uuid();
const pt = z.tuple([z.number().finite(), z.number().finite()]);

/** Id da vista quando o do pacote já está em outro projeto: sempre o mesmo para o par projeto + vista. */
function copyId(siteId: string, vistaId: string) {
  const h = createHash("sha256").update(`${siteId}:${vistaId}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** O projeto do pacote já existe nesta organização? */
export async function findImported(projectId: string) {
  const user = await requireUser(editors);
  if (!uuid.safeParse(projectId).success) return null;
  const [s] = await db.select({ id: sites.id }).from(sites).where(and(eq(sites.id, projectId), eq(sites.orgId, user.orgId))).limit(1);
  return s?.id ?? null;
}

const startSchema = z.object({
  projectId: uuid,
  name: z.string().trim().min(2, "O projeto do arquivo está sem nome.").max(200),
  address: z.string().trim().max(300),
  /** projeto do site que recebe as vistas; nulo = criar */
  siteId: uuid.nullable(),
  vistaIds: z.array(uuid).max(500),
});

export async function startImport(input: z.input<typeof startSchema>): Promise<{ siteId: string; orgId: string; done: string[] } | { error: string }> {
  const user = await requireUser(editors);
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const d = parsed.data;
  let siteId = d.siteId;
  if (siteId) await getSite(user.orgId, siteId);
  else {
    // o projeto herda o id do pacote, a não ser que ele já esteja em uso
    const [taken] = await db.select({ id: sites.id }).from(sites).where(eq(sites.id, d.projectId)).limit(1);
    const [s] = await db
      .insert(sites)
      .values({ ...(taken ? {} : { id: d.projectId }), orgId: user.orgId, name: d.name, address: d.address || null })
      .returning({ id: sites.id });
    siteId = s!.id;
  }
  const target = siteId;
  const rows = d.vistaIds.length
    ? await db
        .select({ id: orthophotos.id })
        .from(orthophotos)
        .where(and(eq(orthophotos.siteId, target), inArray(orthophotos.id, d.vistaIds.flatMap((v) => [v, copyId(target, v)]))))
    : [];
  const have = new Set(rows.map((r) => r.id));
  return { siteId: target, orgId: user.orgId, done: d.vistaIds.filter((v) => have.has(v) || have.has(copyId(target, v))) };
}

const vistaSchema = z.object({
  id: uuid,
  name: z.string().trim().max(200),
  /** momento em que a foto entrou no app (ms) */
  capturedAt: z.number().positive().max(8.64e15),
  url: z.string().url(),
  pathname: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  mmPerPixel: z.number().positive().nullable(),
  sourceUrl: z.string().url().nullable(),
  rectification: z
    .object({
      corners: z.array(pt).length(4),
      widthM: z.number().positive(),
      heightM: z.number().positive(),
      srcW: z.number().int().positive(),
      srcH: z.number().int().positive(),
      extent: z.array(z.number().finite()).length(4),
      precisionMm: z.number().nonnegative(),
    })
    .nullable(),
  damages: z
    .array(
      z.object({
        code: z.string().max(12),
        points: z.array(pt).min(1).max(5000),
        confidence: z.number().min(0).max(1),
        detector: z.string().max(60),
        reason: z.string().max(400).optional(),
        status: z.enum(["sugerido", "aceito", "recusado"]),
        source: z.enum(["ia_deteccao", "ia_contorno"]),
      }),
    )
    .max(1000),
});

/** Vistoria do dia em que a foto foi tirada: as comparações dependem dela. */
async function campaignOn(siteId: string, date: string, userId: string) {
  const [have] = await db
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(and(eq(campaigns.siteId, siteId), eq(campaigns.date, date)))
    .orderBy(desc(campaigns.createdAt))
    .limit(1);
  if (have) return have.id;
  const [c] = await db
    .insert(campaigns)
    .values({ siteId, name: `Vistoria de ${date.split("-").reverse().join("/")}`, date, createdBy: userId })
    .returning({ id: campaigns.id });
  return c!.id;
}

export async function importVista(siteId: string, input: z.input<typeof vistaSchema>): Promise<{ skipped: number } | { error: string }> {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  const parsed = vistaSchema.safeParse(input);
  if (!parsed.success) return { error: "O arquivo tem dados inválidos nesta vista." };
  const v = parsed.data;
  const prefix = `orgs/${user.orgId}/sites/${siteId}/`;
  const ours = (u: string) => isStorageUrl(u) && new URL(u).pathname.slice(1).startsWith(prefix);
  if (!ours(v.url) || !v.pathname.startsWith(prefix)) return { error: "Arquivo inválido." };

  const [taken] = await db.select({ siteId: orthophotos.siteId }).from(orthophotos).where(eq(orthophotos.id, v.id)).limit(1);
  if (taken?.siteId === siteId) return { skipped: 0 }; // já importada
  const oid = taken ? copyId(siteId, v.id) : v.id;

  const types = new Map((await loadDamageTypes(user.orgId)).map((t) => [t.code, t]));
  const now = new Date();
  const base = { siteId, orthophotoId: oid, createdBy: user.id };
  const accepted: (typeof damages.$inferInsert)[] = [];
  const suggestions: (typeof damageSuggestions.$inferInsert)[] = [];
  let skipped = 0;
  for (const d of v.damages) {
    const type = types.get(d.code);
    if (!type || d.points.length < minPoints(type.geometry)) {
      skipped++;
      continue;
    }
    const points = (type.geometry === "ponto" ? d.points.slice(0, 1) : d.points) as Pt[];
    if (d.status === "aceito") {
      accepted.push({
        ...base,
        typeId: type.id,
        geometry: { points },
        ...measure(type.geometry, points, v.mmPerPixel),
        source: d.source,
        aiConfidence: d.confidence,
        aiDetector: d.source === "ia_deteccao" ? d.detector.split(":")[0] : null,
        reviewedBy: user.id,
        reviewedAt: now,
      });
    } else {
      // sem revisão → fila de sugestões do editor; descartada → exemplo negativo, como no site
      suggestions.push({
        ...base,
        typeId: type.id,
        geometry: { points },
        confidence: d.confidence,
        detector: d.detector,
        reason: d.reason ?? null,
        ...(d.status === "recusado" ? { status: "rejeitada" as const, reviewedBy: user.id, reviewedAt: now } : {}),
      });
    }
  }

  const campaignId = await campaignOn(siteId, fmtDate(new Date(v.capturedAt), "yyyy-MM-dd"), user.id);
  // tudo ou nada: uma vista sem os danos dela pareceria já importada na próxima tentativa
  await db.batch([
    db.insert(orthophotos).values({
      id: oid,
      siteId,
      campaignId,
      name: v.name || "Vista",
      kind: v.rectification ? "fachada" : "imagem",
      url: v.url,
      storageKey: v.pathname,
      contentType: "image/jpeg",
      widthPx: v.width,
      heightPx: v.height,
      mmPerPixel: v.mmPerPixel,
      sourceUrl: v.sourceUrl && ours(v.sourceUrl) ? v.sourceUrl : null,
      rectification: v.rectification ? { version: 2, ...v.rectification, controls: [], checks: [], lens: null } : null,
      createdBy: user.id,
    }),
    ...(accepted.length ? [db.insert(damages).values(accepted)] : []),
    ...(suggestions.length ? [db.insert(damageSuggestions).values(suggestions)] : []),
  ]);
  return { skipped };
}

export async function finishImport(siteId: string) {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, siteId));
  revalidatePath(`/bens/${siteId}`);
  revalidatePath("/");
}
