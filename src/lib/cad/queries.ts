import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { normalizeDoc } from "./doc";

const { drawings, orthophotos } = schema;

/** Desenho da organização (ou null), com o projeto da vista de origem (para o "Voltar"). */
export async function getDrawing(orgId: string, id: string) {
  const [row] = await db
    .select({ d: drawings, siteId: orthophotos.siteId })
    .from(drawings)
    .leftJoin(orthophotos, eq(orthophotos.id, drawings.orthophotoId))
    .where(and(eq(drawings.id, id), eq(drawings.orgId, orgId)))
    .limit(1);
  return row ? { ...row.d, siteId: row.siteId, doc: normalizeDoc(row.d.doc) } : null;
}

/** Desenhos técnicos (RayCAD) de um projeto: os feitos sobre as vistas dele. */
export async function listSiteDrawings(orgId: string, siteId: string) {
  return db
    .select({ id: drawings.id, name: drawings.name, updatedAt: drawings.updatedAt, vista: orthophotos.name })
    .from(drawings)
    .innerJoin(orthophotos, eq(orthophotos.id, drawings.orthophotoId))
    .where(and(eq(drawings.orgId, orgId), eq(orthophotos.siteId, siteId)))
    .orderBy(desc(drawings.updatedAt));
}

/** Desenhos da organização, do mais recente para o mais antigo (sem o documento). */
export async function listDrawings(orgId: string) {
  return db
    .select({ id: drawings.id, name: drawings.name, updatedAt: drawings.updatedAt, orthophotoId: drawings.orthophotoId, vista: orthophotos.name })
    .from(drawings)
    .leftJoin(orthophotos, eq(orthophotos.id, drawings.orthophotoId))
    .where(eq(drawings.orgId, orgId))
    .orderBy(desc(drawings.updatedAt))
    .limit(60);
}
