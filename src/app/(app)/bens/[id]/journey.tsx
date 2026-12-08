import Link from "next/link";
import { AlertTriangle, Check } from "lucide-react";
import type { JourneyId, JourneyStep } from "@/lib/next-step";
import { cn } from "@/lib/utils";

/** O que cada etapa abre ao ser clicada (etapa indisponível não abre nada). */
export type StepLinks = Partial<Record<JourneyId, string>>;

/**
 * Jornada do projeto: as 8 etapas sempre visíveis, numa linha só. Feita = marcada; a de agora em
 * destaque; opcional e depois em tom neutro; indisponível (3D só com fotos) acinzentada com aviso.
 * O cartão abaixo traz o título, a explicação e a ação do próximo passo (`children`).
 */
export function Journey({ steps, current, done, links, children }: { steps: JourneyStep[]; current: JourneyId; done: number; links: StepLinks; children?: React.ReactNode }) {
  const cur = steps.find((s) => s.id === current)!;
  return (
    <section className="grid gap-4 rounded-2xl border bg-card p-5" aria-label="Jornada do projeto">
      <div className="flex items-baseline justify-between gap-3">
        <span className="label">Jornada do projeto</span>
        <span className="text-[12px] tabular-nums text-muted-foreground">
          {done} de {steps.length} etapas
        </span>
      </div>
      <ol className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:grid lg:grid-cols-8 lg:overflow-visible">
        {steps.map((s, i) => {
          const href = s.status === "indisponivel" ? undefined : links[s.id];
          const body = (
            <>
              <span
                className={cn(
                  "h-1 rounded-full",
                  s.status === "feito" && "bg-foreground",
                  s.status === "agora" && "bg-brand",
                  (s.status === "depois" || s.status === "opcional") && "bg-muted",
                  s.status === "indisponivel" && "bg-muted opacity-60",
                )}
              />
              <span className="flex items-start gap-1.5">
                <span
                  className={cn(
                    "mt-px grid size-4 shrink-0 place-items-center rounded-full border text-[10px] tabular-nums",
                    s.status === "feito" && "border-foreground bg-foreground text-background",
                    s.status === "agora" && "border-brand text-brand",
                  )}
                >
                  {s.status === "feito" ? <Check className="size-2.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("text-[12px] leading-tight", s.status === "agora" ? "font-medium" : "text-muted-foreground")}>
                  {s.label}
                  {s.status === "opcional" && <span className="block text-[11px] text-muted-foreground/80">opcional</span>}
                </span>
              </span>
              {s.flag && (
                <span className="flex items-start gap-1 rounded-md border border-warning/40 bg-warning/10 px-1.5 py-1 text-[10.5px] leading-tight text-foreground/80">
                  <AlertTriangle className="mt-px size-3 shrink-0 text-warning" /> {s.flag}
                </span>
              )}
            </>
          );
          const cls = cn(
            "grid min-w-[8.5rem] content-start gap-1.5 rounded-lg p-1.5 lg:min-w-0",
            s.status === "indisponivel" && "cursor-not-allowed opacity-55 grayscale",
            href && "transition-colors hover:bg-muted/60",
          );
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
      <div>
        <h2 className="text-[19px] leading-snug font-medium">{cur.title}</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">{cur.body}</p>
      </div>
      {children}
    </section>
  );
}
