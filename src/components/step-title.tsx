/** Título de um passo numerado (telas em que a pessoa faz uma coisa depois da outra). */
export function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 text-[18px] font-semibold">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-sm bg-lilac text-[14px] font-semibold text-foreground tabular-nums">
        {n}
      </span>
      {children}
    </h2>
  );
}
