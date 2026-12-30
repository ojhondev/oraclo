import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Circle, Clock, GraduationCap } from "lucide-react";
import { LESSONS, TOTAL_MINUTES, TRACKS, lessonsOf } from "@/lib/academy";
import { Button } from "@/components/ui/button";
import { PageBody, PageHeader } from "@/components/page-header";
import { Progress } from "./ui";

/** Só apresentação; os dados vêm de page.tsx. */
export function AcademyView({ done }: { done: Set<string> }) {
  const total = LESSONS.length;
  const doneCount = LESSONS.filter((l) => done.has(l.id)).length;
  const next = LESSONS.find((l) => !done.has(l.id));

  return (
    <>
      <PageHeader
        title="Aprenda no seu ritmo"
        description="Aulas curtas, com passo a passo, prints de cada tela e um teste rápido no fim. Siga na ordem ou vá direto ao que precisa."
      />
      <PageBody className="grid grid-cols-1 gap-4">
        {/* progresso geral e próxima aula */}
        <section className="grid gap-6 rounded-3xl bg-lilac p-6 [--muted:rgb(255_255_255/0.55)] [--muted-foreground:var(--foreground)] sm:p-8 dark:[--muted:rgb(0_0_0/0.3)] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="h-display text-[30px]">
                {doneCount === total ? "Você concluiu todas as aulas" : `${doneCount} de ${total} aulas concluídas`}
              </p>
              <p className="flex items-center gap-1.5 text-[14px] text-muted-foreground">
                <Clock className="size-3.5" /> {TRACKS.length} trilhas · cerca de {Math.round(TOTAL_MINUTES / 5) * 5} minutos no total
              </p>
            </div>
            <Progress value={doneCount / total} />
          </div>
          <div className="flex min-w-0 flex-wrap gap-2">
            {next && (
              <Button size="lg" variant="brand" className="max-w-full min-w-0 max-lg:w-full" asChild>
              <Link href={`/academy/${next.id}`}>
                <span className="truncate">
                  {doneCount ? "Continuar" : "Começar"}: {next.title}
                </span>
                <ArrowRight className="size-4 shrink-0" />
              </Link>
              </Button>
            )}
            <Button size="lg" variant="outline" className="border-foreground bg-transparent max-lg:w-full" asChild>
              <Link href="/academy/glossario">
              <BookOpen className="size-4" /> Glossário
            </Link>
            </Button>
          </div>
        </section>

        {/* trilhas */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {TRACKS.map((t, ti) => {
            const lessons = lessonsOf(t.id);
            const n = lessons.filter((l) => done.has(l.id)).length;
            return (
              <section key={t.id} id={t.id} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border bg-card">
                <div className="grid gap-2 border-b p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-peach text-[15px] font-semibold tabular-nums">{ti + 1}</span>
                    <h2 className="min-w-0 flex-1 text-[20px] font-semibold tracking-[-0.03em]">{t.title}</h2>
                    <span className="text-[13.5px] text-muted-foreground tabular-nums">
                      {n}/{lessons.length}
                    </span>
                  </div>
                  <p className="text-[14.5px] text-muted-foreground">{t.description}</p>
                  <Progress value={n / lessons.length} className="mt-1" />
                </div>
                <ol className="divide-y">
                  {lessons.map((l) => {
                    const ok = done.has(l.id);
                    return (
                      <li key={l.id}>
                        <Link href={`/academy/${l.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted">
                          {ok ? <CheckCircle2 className="size-4.5 shrink-0 text-success" /> : <Circle className="size-4.5 shrink-0 text-muted-foreground/60" />}
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15.5px] leading-snug">{l.title}</span>
                            <span className="block truncate text-[13.5px] text-muted-foreground">{l.summary}</span>
                          </span>
                          <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{l.minutes} min</span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
          <section className="flex flex-col justify-between gap-4 rounded-3xl bg-sand p-6">
            <div className="grid gap-2">
              <GraduationCap className="size-5 text-muted-foreground" />
              <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Prefere aprender fazendo?</h2>
              <p className="text-[14.5px] text-muted-foreground">
                A demonstração guiada leva você pelo fluxo inteiro num caso real, a Igreja do Carmo, em 13 missões, sem mexer nos seus projetos.
              </p>
            </div>
            <Link href="/academy/demonstracao" className="inline-flex items-center gap-1.5 text-[16px] font-semibold underline underline-offset-4">
              Como funciona a demonstração <ArrowRight className="size-4" />
            </Link>
          </section>
        </div>
      </PageBody>
    </>
  );
}
