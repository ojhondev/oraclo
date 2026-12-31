import { cn } from "@/lib/utils";
import { HubLogo } from "@/components/hub/brand";

/** Logo completa da área logada; o nome fica branco no tema escuro. A altura vem de className. */
export function BrandLogo({ className }: { className?: string }) {
  return <HubLogo className={cn("h-5 dark:text-white", className)} />;
}
