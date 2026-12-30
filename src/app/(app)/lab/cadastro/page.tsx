import type { Metadata } from "next";
import { desc, eq, isNotNull, and } from "drizzle-orm";
import { listDrawings } from "@/lib/cad/queries";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { LabView } from "./view";

export const metadata: Metadata = { title: "Laboratório · Levantamento cadastral" };

/** Laboratório (experimental, só admin): escolher uma vista em escala para gerar o desenho da fachada. */
export default async function LabCadastroPage() {
  const user = await requireUser(["admin"]);
  const { orthophotos: o, sites: s } = schema;
  const rows = await db
    .select({ id: o.id, name: o.name, kind: o.kind, url: o.url, mm: o.mmPerPixel, w: o.widthPx, h: o.heightPx, site: s.name, fromCloud: o.outputId })
    .from(o)
    .innerJoin(s, eq(s.id, o.siteId))
    .where(and(eq(s.orgId, user.orgId), isNotNull(o.mmPerPixel)))
    .orderBy(desc(o.createdAt))
    .limit(60);
  const drawings = await listDrawings(user.orgId);
  return <LabView rows={rows} drawings={drawings.map((d) => ({ id: d.id, name: d.name, vista: d.vista, updatedAt: d.updatedAt }))} />;
}
