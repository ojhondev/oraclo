import { cn } from "@/lib/utils";
import { HubMark, HubWordmark } from "@/components/hub/brand";

/** Símbolo oficial, com cores próprias (mais largo que alto). */
export function BrandMark({ className }: { className?: string }) {
  return <HubMark className={className} />;
}

/** Nome da marca em texto. */
export function BrandLogo({ className }: { className?: string }) {
  return <HubWordmark className={cn("text-[24px]", className)} />;
}
