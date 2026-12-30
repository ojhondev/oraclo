"use client";

import { useState, useTransition } from "react";
import { Check, CheckCircle2, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { AcademyQuestion } from "@/lib/academy";
import { setLessonDone } from "./actions";
import { cn } from "@/lib/utils";

/** Teste rápido: responde, vê se acertou e a explicação. */
export function Quiz({ questions }: { questions: AcademyQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((p) => p != null).length;
  const right = picked.filter((p, i) => p === questions[i]!.answer).length;
  return (
    <section className="grid gap-7 rounded-3xl border bg-card p-5 sm:p-8" aria-labelledby="teste-rapido">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="teste-rapido" className="h-display text-[32px]">
          Teste rápido
        </h2>
        {answered === questions.length && (
          <span className="rounded-full bg-mint px-4 py-1.5 text-[15px] font-semibold">
            {right} de {questions.length} {right === 1 ? "acerto" : "acertos"}
          </span>
        )}
      </div>
      {questions.map((q, qi) => {
        const p = picked[qi];
        return (
          <fieldset key={q.q} className="grid gap-2">
            <legend className="mb-3 text-[17px] font-semibold tracking-[-0.02em]">
              {qi + 1}. {q.q}
            </legend>
            {q.options.map((o, oi) => {
              const chosen = p === oi;
              const correct = oi === q.answer;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={p != null}
                  onClick={() => setPicked((arr) => arr.map((v, k) => (k === qi ? oi : v)))}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-2.5 text-left text-[16px] transition-colors",
                    p == null && "hover:border-foreground",
                    p != null && correct && "border-success bg-mint",
                    chosen && !correct && "border-destructive bg-destructive/10",
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-current text-[14px] font-semibold">
                    {p != null && correct ? <Check className="size-4" /> : chosen ? <X className="size-4" /> : String.fromCharCode(65 + oi)}
                  </span>
                  {o}
                </button>
              );
            })}
            {p != null && <p className={cn("rounded-2xl px-4 py-3 text-[15.5px] leading-relaxed", p === q.answer ? "bg-mint" : "bg-muted")}>{q.explain}</p>}
          </fieldset>
        );
      })}
      {answered > 0 && (
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => setPicked(questions.map(() => null))}>
          <RotateCcw /> Responder de novo
        </Button>
      )}
    </section>
  );
}

/** Marcar a aula como concluída (progresso salvo por usuário). */
export function DoneButton({ lessonId, initial }: { lessonId: string; initial: boolean }) {
  const [done, setDone] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <Button
      size="lg"
      variant={done ? "outline" : "brand"}
      disabled={pending}
      onClick={() =>
        start(async () => {
          try {
            setDone(await setLessonDone(lessonId, !done));
          } catch {
            toast.error("Não foi possível salvar o progresso.");
          }
        })
      }
    >
      {done ? (
        <>
          <CheckCircle2 /> Aula concluída
        </>
      ) : (
        <>
          <Check /> Marcar como concluída
        </>
      )}
    </Button>
  );
}
