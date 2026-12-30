import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { AcademyView } from "./academy-view";

export const metadata: Metadata = { title: "Academy" };

export default async function AcademyPage() {
  const user = await requireUser();
  const rows = await db
    .select({ lessonId: schema.academyProgress.lessonId })
    .from(schema.academyProgress)
    .where(eq(schema.academyProgress.userId, user.id));
  const done = new Set(rows.map((r) => r.lessonId));

  return <AcademyView done={done} />;
}
