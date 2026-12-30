import { cn } from "@/lib/utils";
import { HubMark, HubWordmark } from "@/components/hub/brand";

/** Símbolo oficial, com cores próprias (mais largo que alto). */
export function BrandMark({ className, onDark }: { className?: string; /** Símbolo sobre fundo escuro. */ onDark?: boolean }) {
  return <HubMark className={className} onDark={onDark} />;
}

/** Símbolo em superfície que muda com o tema: a versão certa aparece no claro e no escuro. */
export function BrandMarkAuto({ className }: { className?: string }) {
  return (
    <>
      <HubMark className={cn("dark:hidden", className)} />
      <HubMark onDark className={cn("hidden dark:block", className)} />
    </>
  );
}

/** Nome da marca em texto. */
export function BrandLogo({ className }: { className?: string }) {
  return <HubWordmark className={cn("text-[24px]", className)} />;
}
