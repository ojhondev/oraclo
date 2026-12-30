import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";
import type { JourneyId, JourneyStep } from "@/lib/next-step";
import { cn } from "@/lib/utils";

/** O que cada etapa abre ao ser clicada (etapa indisponível não abre nada). */
export type StepLinks = Partial<Record<JourneyId, string>>;

/**
 * Jornada do projeto. Em cima, o próximo passo em destaque: título, explicação e um botão laranja
 * (`children`). Embaixo, as 8 etapas sempre visíveis: feita = marcada; a de agora em laranja; opcional
 * e depois em tom neutro; indisponível (3D só com fotos) acinzentada com aviso.
 */
export function Journey({ steps, current, done, links, children }: { steps: JourneyStep[]; current: JourneyId; done: number; links: StepLinks; children?: React.ReactNode }) {
  const cur = steps.find((s) => s.id === current)!;
  return (
    <section className="overflow-hidden rounded-3xl border bg-card" aria-label="Jornada do projeto">
      <div className="grid gap-6 bg-sand p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <p className="text-[15px] font-semibold">
            Próximo passo <span className="font-normal text-foreground/75">· {done} de {steps.length} etapas feitas</span>
          </p>
          <h2 className="h-display mt-2 text-[clamp(30px,3.2vw,44px)]">{cur.title}</h2>
          <p className="mt-3 max-w-[60ch] text-[16.5px] leading-relaxed text-pretty text-foreground/80">{cur.body}</p>
        </div>
        {children && <div className="lg:max-w-md">{children}</div>}
      </div>
      <ol className="relative no-scrollbar flex gap-1 overflow-x-auto p-3 xl:grid xl:grid-cols-8 xl:overflow-visible">
        {steps.map((s, i) => {
          const href = s.status === "indisponivel" ? undefined : links[s.id];
          const body = (
            <>
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border text-[13px] font-semibold tabular-nums",
                  s.status === "feito" && "border-primary bg-primary text-primary-foreground",
                  s.status === "agora" && "border-brand bg-brand font-bold text-white",
                )}
              >
                {s.status === "feito" ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("text-[14px] leading-tight", s.status === "agora" ? "font-bold" : s.status === "feito" ? "font-medium" : "text-muted-foreground")}>
                {s.label}
                {s.status === "opcional" && <span className="block text-[13px]">opcional</span>}
                {s.status === "feito" && <span className="sr-only"> (feita)</span>}
              </span>
              {s.flag && (
                <span className="flex items-start gap-1 text-[12.5px] leading-tight text-muted-foreground">
                  <AlertTriangle className="mt-px size-3.5 shrink-0 text-warning" /> {s.flag}
                </span>
              )}
            </>
          );
          const cls = cn("grid w-36 shrink-0 content-start gap-2 rounded-xl p-3 xl:w-auto", s.status === "indisponivel" && "cursor-not-allowed", href && "transition-colors hover:bg-muted");
          return (
            <li key={s.id} className="contents">
              {href ? (
                <Link href={href} className={cls} aria-current={s.status === "agora" ? "step" : undefined}>
                  {body}
                </Link>
              ) : (
                <div className={cls} aria-disabled={s.status === "indisponivel" || undefined} title={s.flag}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
