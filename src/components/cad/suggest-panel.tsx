"use client";

import { Check, Loader2, Sparkles, X } from "lucide-react";

/** IA assistente: procurar na foto as parecidas com os blocos-modelo e revisar as sugestões. */
export function SuggestPanel({ hasImage, busy, total, selected, onSearch, onAccept, onReject }: {
  hasImage: boolean;
  /** Etapa em andamento (null = parado). */
  busy: string | null;
  /** Sugestões no desenho. */
  total: number;
  /** Sugestões selecionadas agora. */
  selected: number;
  onSearch: () => void;
  onAccept: (scope: "sel" | "todas") => void;
  onReject: (scope: "sel" | "todas") => void;
}) {
  return (
    <section className="grid gap-2 border-b p-4 text-[14px]">
      <p className="flex items-center gap-1.5 text-[14px] font-semibold">
        <Sparkles className="size-4 text-brand-ink" /> IA assistente
      </p>
      {!hasImage ? (
        <p className="text-[13px] text-muted-foreground">Este desenho não tem foto de fundo. Comece um desenho a partir de uma vista para a IA procurar janelas e portas.</p>
      ) : (
        <>
          <p className="text-[13px] text-muted-foreground">
            Coloque um bloco em cima de uma janela da foto e ajuste a medida. Selecione e procure as parecidas. Sem nada selecionado, a IA usa um bloco de cada tipo.
          </p>
          <button
            onClick={onSearch}
            disabled={!!busy}
            className="flex h-10 lg:h-8 items-center justify-center gap-2 rounded-md bg-primary font-semibold text-[14px] text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {busy ?? "Procurar parecidas na foto"}
          </button>
        </>
      )}
      {selected > 0 && (
        <div className="grid gap-2.5 rounded-2xl border border-peach bg-peach/25 p-3.5">
          <span className="text-[13px]">{selected === 1 ? "Sugestão da IA selecionada" : `${selected} sugestões selecionadas`}</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => onAccept("sel")} className="flex h-10 lg:h-8 items-center justify-center gap-1 rounded-md bg-primary font-semibold text-[13px] text-primary-foreground">
              <Check className="size-3.5" /> Aceitar
            </button>
            <button onClick={() => onReject("sel")} className="flex h-10 lg:h-8 items-center justify-center gap-1 rounded-md border border-input bg-background font-medium text-[13px] hover:bg-muted">
              <X className="size-3.5" /> Recusar
            </button>
          </div>
        </div>
      )}
      {total > 0 && (
        <div className="grid gap-1.5">
          <span className="text-[13px] text-muted-foreground">
            {total} {total === 1 ? "sugestão" : "sugestões"} em laranja tracejado. Clique numa para revisar só ela, ou:
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => onAccept("todas")} className="h-10 rounded-md border border-input bg-background font-medium text-[13px] hover:bg-muted">
              Aceitar todas
            </button>
            <button onClick={() => onReject("todas")} className="h-10 rounded-md border border-input font-medium text-[13px] text-destructive hover:bg-muted">
              Recusar todas
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
