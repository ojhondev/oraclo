import "server-only";
import { cache } from "react";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { loadDiagnosis } from "@/lib/diagnosis";
import { fmtDate } from "@/lib/format";
import type { Pt } from "@/lib/geometry";
import { getLaudoDraft } from "@/lib/laudo-draft";
import { campaignKey, resolveLaudo } from "@/lib/laudo-text";
import { buildReport, draftFor, type ReportInput, type ShareOptions } from "@/lib/report";

const { reportShares, sites, organizations, users, outputs, orthophotos, campaigns, damages, vistaAlignments } = schema;

export type Share = ShareOptions & { token: string; expiresAt: Date | null; views: number; lastViewedAt: Date | null };

const columns = {
  token: reportShares.token,
  showPrices: reportShares.showPrices,
  show3d: reportShares.show3d,
  showCompare: reportShares.showCompare,
  showPdf: reportShares.showPdf,
  expiresAt: reportShares.expiresAt,
  views: reportShares.views,
  lastViewedAt: reportShares.lastViewedAt,
};

/** Link do laudo interativo de um projeto (já validado com getSite). Se a tabela ainda não existir, devolve null. */
export async function getShare(siteId: string, campaignId: string | null): Promise<Share | null> {
  try {
    const [row] = await db.select(columns).from(reportShares).where(and(eq(reportShares.siteId, siteId), eq(reportShares.campaignKey, campaignKey(campaignId)))).limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

/** Link aberto pelo cliente: existe e está no prazo. Uma consulta por requisição (página e metadados). */
export const findShare = cache(async (token: string) => {
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;
  const [row] = await db
    .select({ share: reportShares, site: sites, org: organizations })
    .from(reportShares)
    .innerJoin(sites, eq(sites.id, reportShares.siteId))
    .innerJoin(organizations, eq(organizations.id, sites.orgId))
    .where(eq(reportShares.token, token))
    .limit(1);
  if (!row || (row.share.expiresAt && row.share.expiresAt <= new Date())) return null;
  return row;
});
export type FoundShare = NonNullable<Awaited<ReturnType<typeof findShare>>>;

/** Diagnóstico e texto do laudo com as escolhas do link já aplicadas. Base da página e do PDF do cliente. */
export async function loadShared({ share, site }: FoundShare) {
  const campaignId = share.campaignKey === "all" ? null : share.campaignKey;
  const dx = await loadDiagnosis(site.orgId, site.id, campaignId);
  // vistoria apagada depois: não cair para "todas", que mostraria mais do que foi compartilhado
  if (campaignId && !dx.campaign) return null;
  const [draft, author] = await Promise.all([
    getLaudoDraft(site.id, campaignId),
    share.createdBy
      ? db.select({ name: users.name, professionalId: users.professionalId }).from(users).where(eq(users.id, share.createdBy)).then((r) => r[0] ?? null)
      : null,
  ]);
  const signer = author ?? { name: "", professionalId: null };
  const text = resolveLaudo(draftFor(draft, share), { author: signer, summaryFacts: { ...dx.kpis, vistas: dx.vistas.length } });
  return { dx, author: signer, text };
}

export async function loadReport(found: FoundShare) {
  const { share, site, org } = found;
  const shared = await loadShared(found);
  if (!shared) return null;
  const [files, compare] = await Promise.all([
    share.show3d ? db.select().from(outputs).where(eq(outputs.siteId, site.id)).orderBy(desc(outputs.createdAt)) : [],
    share.showCompare ? loadCompare(site.id, shared.dx.vistas.map((v) => v.id)) : null,
  ]);
  return buildReport({ site, office: org, dx: shared.dx, text: shared.text, outputs: files, compare, options: share });
}

/** O alinhamento mais recente em que a vista "depois" é uma das compartilhadas. */
async function loadCompare(siteId: string, vistaIds: string[]): Promise<ReportInput["compare"]> {
  if (!vistaIds.length) return null;
  const [al] = await db
    .select()
    .from(vistaAlignments)
    .where(and(eq(vistaAlignments.siteId, siteId), inArray(vistaAlignments.bId, vistaIds)))
    .orderBy(desc(vistaAlignments.updatedAt))
    .limit(1);
  if (!al) return null;
  const pair = [al.aId, al.bId];
  const [vs, ds] = await Promise.all([
    db
      .select({ id: orthophotos.id, url: orthophotos.url, width: orthophotos.widthPx, height: orthophotos.heightPx, createdAt: orthophotos.createdAt, campaign: campaigns.name, date: campaigns.date })
      .from(orthophotos)
      .leftJoin(campaigns, eq(campaigns.id, orthophotos.campaignId))
      .where(inArray(orthophotos.id, pair)),
    db.select({ id: damages.id, typeId: damages.typeId, geometry: damages.geometry, vista: damages.orthophotoId }).from(damages).where(inArray(damages.orthophotoId, pair)),
  ]);
  const shot = (id: string) => {
    const v = vs.find((x) => x.id === id);
    if (!v) return null;
    return {
      url: v.url, width: v.width, height: v.height, label: v.campaign ?? "Vistoria", date: v.date ?? fmtDate(v.createdAt, "yyyy-MM-dd"),
      damages: ds.filter((d) => d.vista === id).map((d) => ({ id: d.id, typeId: d.typeId, points: (d.geometry?.points ?? []) as Pt[] })),
    };
  };
  const before = shot(al.aId);
  const after = shot(al.bId);
  return before && after ? { before, after, matrix: al.matrix } : null;
}
