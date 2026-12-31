import { cn } from "@/lib/utils";

/** Etiqueta de recurso em teste (módulo 3D). */
export function BetaBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[18px] shrink-0 items-center rounded-sm border border-input bg-background px-1 text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      Beta
    </span>
  );
}
