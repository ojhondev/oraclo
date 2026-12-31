import type { Metadata } from "next";
import { count, desc, eq } from "drizzle-orm";
import { requireUser, editors } from "@/lib/auth";
import { listSites } from "@/lib/sites";
import { db, schema } from "@/lib/db";
import { siteKinds } from "@/lib/labels";
import { todayISO } from "@/lib/format";
import { inspectionState } from "@/lib/next-step";
import type { HomeMap, HomeSite } from "./home-search";
import { HomeView } from "./home-view";

export const metadata: Metadata = { title: "Início" };

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();
  const { buscar, q } = await searchParams;
  const { orthophotos: o, sites: s, damages: d } = schema;
  const [rows, mapRows] = await Promise.all([
    listSites(user.orgId),
    db
      .select({ id: o.id, siteId: o.siteId, name: o.name, siteName: s.name, damageCount: count(d.id) })
      .from(o)
      .innerJoin(s, eq(s.id, o.siteId))
      .leftJoin(d, eq(d.orthophotoId, o.id))
      .where(eq(s.orgId, user.orgId))
      .groupBy(o.id, s.name)
      .orderBy(desc(o.createdAt)),
  ]);

  const today = todayISO();
  const inspectionBadge = (iso: string | null) => {
    const st = inspectionState(iso, today);
    if (st.kind === "atrasada") return { late: true, label: "Vistoria atrasada" };
    if (st.kind === "perto") return { late: false, label: st.days === 0 ? "Vistoria hoje" : `Vistoria em ${st.days} ${st.days === 1 ? "dia" : "dias"}` };
    return null;
  };
  const sites: HomeSite[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    kind: siteKinds[r.kind],
    city: r.city,
    state: r.state,
    protection: r.protection !== "nenhuma" ? r.protectionBody || "Tombado" : null,
    inspection: inspectionBadge(r.nextInspectionAt),
    elementCount: r.elementCount,
    damageCount: r.damageCount,
  }));
  const maps: HomeMap[] = mapRows;

  return <HomeView sites={sites} maps={maps} canEdit={editors.includes(user.role)} autoFocus={buscar === "1"} initialQuery={typeof q === "string" ? q : ""} />;
}
