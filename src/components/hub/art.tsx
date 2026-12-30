import { cn } from "@/lib/utils";

/* Ilustrações próprias do HubScan. Todas decorativas (aria-hidden). */

/** Selo em estrela que gira devagar, com um símbolo parado no meio. */
export function Sticker({ className, fill = "#ff4400", children }: { className?: string; fill?: string; children?: React.ReactNode }) {
  const n = 14;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? 40 : 50;
    const a = (i / (n * 2)) * Math.PI * 2;
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <span aria-hidden className={cn("relative grid size-16 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 100 100" className="hub-spin absolute inset-0 size-full">
        <polygon points={pts} fill={fill} />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Seta solta, desenhada como a mão. */
export function Squiggle({ className, color = "#ff4400" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 220 110" aria-hidden className={cn("h-auto w-[180px]", className)} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 62C26 14 66 6 92 40s46 62 82 44c18-9 27-28 30-50" />
      <path d="M184 46l20-14 9 23" />
    </svg>
  );
}

