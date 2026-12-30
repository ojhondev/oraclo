import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { requireOps } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { LeadsView } from "./leads-view";

export const metadata: Metadata = { title: "Solicitações" };

/** Pedidos de diagnóstico feitos pelo site público (só a equipe do HubScan vê). */
export default async function LeadsPage() {
  await requireOps();
  const leads = await db.select().from(schema.leads).orderBy(desc(schema.leads.createdAt)).limit(500);

  return <LeadsView leads={leads} />;
}
