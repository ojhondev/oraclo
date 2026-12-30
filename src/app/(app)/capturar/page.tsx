import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { capturers, requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { CaptureView } from "./capture-view";

export const metadata: Metadata = { title: "Capturar" };

/** Atalho de campo: escolher o projeto e começar a filmar, sem passar pelas vistorias. */
export default async function CapturePickerPage() {
  const user = await requireUser(capturers);
  const sites = await db
    .select({ id: schema.sites.id, name: schema.sites.name, city: schema.sites.city })
    .from(schema.sites)
    .where(eq(schema.sites.orgId, user.orgId))
    .orderBy(desc(schema.sites.updatedAt))
    .limit(40);

  return <CaptureView sites={sites} />;
}
