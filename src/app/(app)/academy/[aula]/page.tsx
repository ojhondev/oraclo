import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { findLesson } from "@/lib/academy";
import { LessonView } from "./view";

export async function generateMetadata({ params }: PageProps<"/academy/[aula]">): Promise<Metadata> {
  const lesson = findLesson((await params).aula);
  return { title: lesson ? `${lesson.title} · Academy` : "Academy" };
}

export default async function LessonPage({ params }: PageProps<"/academy/[aula]">) {
  const { aula } = await params;
  const lesson = findLesson(aula);
  if (!lesson) notFound();
  const user = await requireUser();
  const [row] = await db
    .select({ id: schema.academyProgress.id })
    .from(schema.academyProgress)
    .where(and(eq(schema.academyProgress.userId, user.id), eq(schema.academyProgress.lessonId, lesson.id)));
  return <LessonView lesson={lesson} done={!!row} />;
}
