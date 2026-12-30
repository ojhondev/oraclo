import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = { title: "Meu perfil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [u] = await db
    .select({ professionalId: schema.users.professionalId })
    .from(schema.users)
    .where(eq(schema.users.id, user.id));
  return <ProfileView user={user} professionalId={u?.professionalId ?? null} />;
}
