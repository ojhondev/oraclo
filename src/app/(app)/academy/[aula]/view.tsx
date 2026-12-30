import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Clock, ExternalLink } from "lucide-react";
import { TRACKS, lessonsOf, neighbors, type AcademyLesson } from "@/lib/academy";
import { PageBody, PageHeader } from "@/components/page-header";
import { DemoLauncher } from "@/components/demo-tour";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Block } from "../ui";
import { DoneButton, Quiz } from "../lesson-client";

/** Página de aula: conteúdo à esquerda e, no computador, as aulas da trilha ao lado. */
export function LessonView({ lesson, done }: { lesson: AcademyLesson; done: boolean }) {
  const track = TRACKS.find((t) => t.id === lesson.track)!;
  const inTrack = lessonsOf(track.id);
  const pos = inTrack.findIndex((l) => l.id === lesson.id) + 1;
  const { prev, next } = neighbors(lesson.id);
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/academy", label: "Academy" }, { href: `/academy#${track.id}`, label: track.title }, { label: `Aula ${pos} de ${inTrack.length}` }]}
        title={lesson.title}
        description={lesson.summary}
      />
      <PageBody className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
        <div className="grid min-w-0 gap-8">
          <section className="grid gap-3 rounded-3xl bg-sky p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Nesta aula você vai</h2>
              <span className="flex items-center gap-1.5 text-[14.5px] font-medium">
                <Clock className="size-4" /> {lesson.minutes} min
              </span>
            </div>
            <ul className="grid gap-2 text-[16.5px]">
              {lesson.objectives.map((o) => (
                <li key={o} className="flex gap-2.5">
                  <Check className="mt-1 size-4 shrink-0" /> {o}
                </li>
              ))}
            </ul>
          </section>

          <article className="grid gap-6">
            {lesson.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </article>

          {lesson.pitfalls?.length ? (
            <section className="grid gap-3">
              <h2 className="h-display mb-1 text-[32px]">Problemas comuns</h2>
              {lesson.pitfalls.map((p) => (
                <details key={p.q} className="group rounded-2xl border bg-card">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 text-[17px] font-semibold tracking-[-0.025em] [&::-webkit-details-marker]:hidden">
                    {p.q}
                    <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="max-w-[72ch] px-5 pb-5 text-[16px] leading-relaxed text-foreground/85">{p.a}</p>
                </details>
              ))}
            </section>
          ) : null}

          {lesson.check?.length ? <Quiz questions={lesson.check} /> : null}

          <section className="flex flex-wrap items-center gap-3 rounded-3xl bg-sand p-6 sm:p-8">
            <p className="mr-auto text-[20px] font-semibold tracking-[-0.03em]">Terminou a aula?</p>
            {lesson.id === "demonstracao" && <DemoLauncher variant="button" />}
            {lesson.practice && (
              <Button size="lg" variant="outline" asChild>
                <Link href={lesson.practice.href}>
                  <ExternalLink /> Praticar: {lesson.practice.label}
                </Link>
              </Button>
            )}
            <DoneButton lessonId={lesson.id} initial={done} />
          </section>

          <nav className="grid gap-3 sm:grid-cols-2" aria-label="Outras aulas">
            {prev ? (
              <Link href={`/academy/${prev.id}`} className="grid gap-1 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground">
                <span className="flex items-center gap-1.5 text-[14px] text-muted-foreground">
                  <ArrowLeft className="size-4" /> Anterior
                </span>
                <span className="text-[17px] font-semibold tracking-[-0.025em]">{prev.title}</span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            <Link href={next ? `/academy/${next.id}` : "/academy"} className="grid gap-1 rounded-2xl border bg-card p-5 text-right transition-colors hover:border-foreground">
              <span className="flex items-center justify-end gap-1.5 text-[14px] text-muted-foreground">
                {next ? "Próxima" : "Fim das aulas"} <ArrowRight className="size-4" />
              </span>
              <span className="text-[17px] font-semibold tracking-[-0.025em]">{next ? next.title : "Voltar à Academy"}</span>
            </Link>
          </nav>
        </div>

        <aside className="sticky top-6 hidden rounded-3xl border bg-card p-5 xl:block" aria-label="Aulas da trilha">
          <p className="mb-3 px-2 text-[17px] font-semibold tracking-[-0.025em]">{track.title}</p>
          <ol className="grid gap-0.5">
            {inTrack.map((l, i) => (
              <li key={l.id}>
                <Link
                  href={`/academy/${l.id}`}
                  aria-current={l.id === lesson.id ? "page" : undefined}
                  className={cn("flex gap-3 rounded-xl px-2 py-2 text-[15px] leading-snug", l.id === lesson.id ? "bg-muted font-semibold" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
                >
                  <span className="w-5 shrink-0 text-right tabular-nums">{i + 1}</span> {l.title}
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </PageBody>
    </>
  );
}
