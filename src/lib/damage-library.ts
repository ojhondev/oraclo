import "server-only";
import { isNull } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { DEFAULT_DAMAGE_TYPES } from "@/lib/damage-defaults";

/** Garante a biblioteca padrão (orgId nulo) no banco — insere só os códigos que faltam. */
export async function ensureDefaultDamageTypes() {
  const have = await db
    .select({ code: schema.damageTypes.code })
    .from(schema.damageTypes)
    .where(isNull(schema.damageTypes.orgId));
  const existing = new Set(have.map((r) => r.code));
  const missing = DEFAULT_DAMAGE_TYPES.map((t, i) => ({ ...t, orgId: null, sortOrder: i })).filter(
    (t) => !existing.has(t.code),
  );
  if (missing.length) await db.insert(schema.damageTypes).values(missing);
}
