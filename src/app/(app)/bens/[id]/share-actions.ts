"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { editors, requireUser } from "@/lib/auth";
import { getSite } from "@/lib/sites";
import { campaignKey } from "@/lib/laudo-text";

const { reportShares, campaigns } = schema;
const FAIL = { error: "Não foi possível salvar agora. Tente de novo em instantes." };
const newShareToken = () => crypto.randomBytes(32).toString("base64url");

const optionsSchema = z
  .object({
    showPrices: z.boolean(),
    show3d: z.boolean(),
    showCompare: z.boolean(),
    showPdf: z.boolean(),
    /** Dias de validade a partir de hoje; nulo = sem prazo. */
    days: z.number().int().min(1).max(730).nullable(),
  })
  .partial();

/** Confere acesso e devolve a condição do link deste projeto e vistoria. */
async function target(siteId: string, campaignId: string | null) {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  if (campaignId) {
    if (!/^[0-9a-f-]{36}$/i.test(campaignId)) return null;
    const [c] = await db.select({ id: campaigns.id }).from(campaigns).where(and(eq(campaigns.id, campaignId), eq(campaigns.siteId, siteId))).limit(1);
    if (!c) return null;
  }
  const key = campaignKey(campaignId);
  return { user, key, where: and(eq(reportShares.siteId, siteId), eq(reportShares.campaignKey, key)) };
}

/** Cria o link do cliente. Com um link já criado, não muda nada. */
export async function createShare(siteId: string, campaignId: string | null) {
  const t = await target(siteId, campaignId);
  if (!t) return { error: "Vistoria não encontrada." };
  try {
    await db.insert(reportShares).values({ siteId, campaignKey: t.key, token: newShareToken(), createdBy: t.user.id }).onConflictDoNothing();
  } catch {
    return FAIL;
  }
  revalidatePath(`/bens/${siteId}`);
  return { ok: true as const };
}

export async function updateShare(siteId: string, campaignId: string | null, input: unknown) {
  const t = await target(siteId, campaignId);
  const parsed = optionsSchema.safeParse(input);
  if (!t || !parsed.success) return { error: "Opção inválida." };
  const { days, ...options } = parsed.data;
  try {
    await db
      .update(reportShares)
      .set({ ...options, ...(days !== undefined && { expiresAt: days === null ? null : new Date(Date.now() + days * 864e5) }) })
      .where(t.where);
  } catch {
    return FAIL;
  }
  revalidatePath(`/bens/${siteId}`);
  return { ok: true as const };
}

/** Troca o endereço: o link antigo para de abrir na hora. */
export async function renewShare(siteId: string, campaignId: string | null) {
  const t = await target(siteId, campaignId);
  if (!t) return { error: "Vistoria não encontrada." };
  try {
    await db.update(reportShares).set({ token: newShareToken(), views: 0, lastViewedAt: null, createdBy: t.user.id }).where(t.where);
  } catch {
    return FAIL;
  }
  revalidatePath(`/bens/${siteId}`);
  return { ok: true as const };
}

export async function removeShare(siteId: string, campaignId: string | null) {
  const t = await target(siteId, campaignId);
  if (!t) return { error: "Vistoria não encontrada." };
  try {
    await db.delete(reportShares).where(t.where);
  } catch {
    return FAIL;
  }
  revalidatePath(`/bens/${siteId}`);
  return { ok: true as const };
}
