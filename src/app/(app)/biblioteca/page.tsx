import type { Metadata } from "next";
import { asc, eq, isNull, or } from "drizzle-orm";
import { editors, requireUser } from "@/lib/auth";
import { loadPrices } from "@/lib/prices";
import { db, schema } from "@/lib/db";
import { ensureDefaultDamageTypes } from "@/lib/damage-library";
import { LibraryView } from "./library-view";

export const metadata: Metadata = { title: "Biblioteca de danos" };

export default async function LibraryPage() {
  const user = await requireUser();
  const t = schema.damageTypes;
  const load = () =>
    db.select().from(t).where(or(isNull(t.orgId), eq(t.orgId, user.orgId))).orderBy(asc(t.sortOrder), asc(t.name));
  let types = await load();
  if (types.length === 0) {
    await ensureDefaultDamageTypes();
    types = await load();
  }
  const prices = await loadPrices(user.orgId, types);
  const canEdit = editors.includes(user.role);

  return <LibraryView types={types} prices={prices} canEdit={canEdit} />;
}
