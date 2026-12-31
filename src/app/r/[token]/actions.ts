"use server";

import { eq, sql } from "drizzle-orm";
import { getUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { findShare } from "@/lib/report-share";

/** Conta uma abertura do link. Chamada pelo navegador (prévia do WhatsApp não conta) e ignora o próprio escritório. */
export async function countView(token: string) {
  const found = await findShare(token);
  if (!found) return;
  const user = await getUser();
  if (user?.orgId === found.site.orgId) return;
  await db.update(schema.reportShares).set({ views: sql`${schema.reportShares.views} + 1`, lastViewedAt: new Date() }).where(eq(schema.reportShares.id, found.share.id));
}
