import { cn } from "@/lib/utils";

/** Etiqueta de recurso em teste (módulo 3D). */
export function BetaBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full bg-lilac px-2 text-[11px] font-semibold text-[#142127] dark:text-white",
        className,
      )}
    >
      Beta
    </span>
  );
}
