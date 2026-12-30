import { cn } from "@/lib/utils";

/**
 * Símbolo do HubScan (provisório): dois pilares formam o "H" e a linha de varredura os atravessa,
 * saindo para os dois lados. A cor da linha vem de --beam (laranja por padrão).
 */
export function HubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 40" aria-hidden className={cn("h-7 w-auto shrink-0", className)}>
      <path d="M8 3h9v34H8zM27 3h9v34h-9z" fill="currentColor" />
      <path d="M0 17h44v6H0z" fill="var(--beam, #ff4400)" />
    </svg>
  );
}

/** Nome "HubScan" em texto: herda cor e tamanho de quem usa. */
export function HubWordmark({ className }: { className?: string }) {
  return <span className={cn("text-[23px] leading-none font-extrabold tracking-[-0.055em]", className)}>HubScan</span>;
}
