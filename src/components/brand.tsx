import { cn } from "@/lib/utils";
import { HubLogo, HubMark } from "@/components/hub/brand";

/** Símbolo em superfície que muda com o tema: a versão certa aparece no claro e no escuro. */
export function BrandMarkAuto({ className }: { className?: string }) {
  return (
    <>
      <HubMark className={cn("dark:hidden", className)} />
      <HubMark onDark className={cn("hidden dark:block", className)} />
    </>
  );
}

/** Logo completa da área logada; o nome fica branco no tema escuro. A altura vem de className. */
export function BrandLogo({ className }: { className?: string }) {
  return <HubLogo className={cn("h-5 dark:text-white", className)} />;
}
