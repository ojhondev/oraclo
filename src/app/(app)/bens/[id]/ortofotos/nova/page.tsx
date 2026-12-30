import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { editors, requireUser } from "@/lib/auth";
import { getSite } from "@/lib/sites";
import { db, schema } from "@/lib/db";
import { NovaVistaView, TIPOS } from "./view";
import { DEMO } from "@/lib/demo";

export const metadata: Metadata = { title: "Nova vista" };

export default async function NewVistaPage({ params, searchParams }: PageProps<"/bens/[id]/ortofotos/nova">) {
  const { id } = await params;
  const sp = await searchParams;
  const tipo = TIPOS.find((t) => t.id === sp.tipo)?.id ?? "fachada";
  const vistoria = typeof sp.vistoria === "string" ? sp.vistoria : null;
  const user = await requireUser(editors);
  const site = await getSite(user.orgId, id);
  const [elements, campaigns] = await Promise.all([
    db
      .select({ id: schema.elements.id, name: schema.elements.name })
      .from(schema.elements)
      .where(eq(schema.elements.siteId, id))
      .orderBy(asc(schema.elements.sortOrder), asc(schema.elements.createdAt)),
    db
      .select({ id: schema.campaigns.id, name: schema.campaigns.name })
      .from(schema.campaigns)
      .where(eq(schema.campaigns.siteId, id))
      .orderBy(desc(schema.campaigns.date), desc(schema.campaigns.createdAt)),
  ]);
  const defaultCampaignId = campaigns.find((c) => c.id === vistoria)?.id ?? campaigns[0]?.id ?? null;

  return (
    <NovaVistaView
      site={{ id: site.id, name: site.name }}
      orgId={user.orgId}
      tipo={tipo}
      vistoria={vistoria}
      elements={elements}
      campaigns={campaigns}
      defaultCampaignId={defaultCampaignId}
      demo={
        site.isDemo
          ? { src: DEMO.photo, targets: DEMO.targets, name: DEMO.vistaName, widthM: DEMO.widthM, heightM: DEMO.heightM, credit: DEMO.credit, lineGuide: DEMO.lineGuide, check: DEMO.check }
          : undefined
      }
    />
  );
}
