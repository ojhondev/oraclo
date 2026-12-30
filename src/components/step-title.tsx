/** Título de um passo numerado (telas em que a pessoa faz uma coisa depois da outra). */
export function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-[20px] font-semibold tracking-[-0.03em]">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-[15px] font-semibold tracking-normal text-background tabular-nums">
        {n}
      </span>
      {children}
    </h2>
  );
}
