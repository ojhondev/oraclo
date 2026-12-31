import "server-only";
import { and, desc, eq, ne } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { campaignKey, REUSABLE, type LaudoDraft, type TextField } from "@/lib/laudo-text";

/**
 * Rascunho salvo do laudo de um projeto (já validado com getSite). Tolerante a falhas: se a tabela ainda
 * não existir ou o banco não responder, devolve null e o laudo sai com o texto padrão.
 */
export async function getLaudoDraft(siteId: string, campaignId: string | null): Promise<LaudoDraft | null> {
  try {
    const [row] = await db
      .select({ content: schema.reportDrafts.content })
      .from(schema.reportDrafts)
      .where(and(eq(schema.reportDrafts.siteId, siteId), eq(schema.reportDrafts.campaignKey, campaignKey(campaignId))))
      .limit(1);
    return row?.content ?? null;
  } catch {
    return null;
  }
}

/** Textos que se repetem (método, normas, cor…) do último laudo de OUTRO projeto do mesmo escritório. */
export async function lastDraftTexts(orgId: string, siteId: string): Promise<Partial<Record<TextField, string>> | null> {
  try {
    const [row] = await db
      .select({ content: schema.reportDrafts.content })
      .from(schema.reportDrafts)
      .innerJoin(schema.sites, eq(schema.sites.id, schema.reportDrafts.siteId))
      .where(and(eq(schema.sites.orgId, orgId), ne(schema.reportDrafts.siteId, siteId)))
      .orderBy(desc(schema.reportDrafts.updatedAt))
      .limit(1);
    const found = REUSABLE.flatMap((k) => (row?.content[k] ? [[k, row.content[k]] as const] : []));
    return found.length ? Object.fromEntries(found) : null;
  } catch {
    return null;
  }
}
