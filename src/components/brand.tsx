import { cn } from "@/lib/utils";

/**
 * Símbolo do ArchRay: cubos terracota (#DB7857) com "aray" em branco (public/brand/icone.png).
 * É colorido e funciona igual nos temas claro e escuro, então não é invertido.
 * Versão branca vazada, para fundos coloridos: icone-branco.png.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/icone.png" alt="" aria-hidden width={359} height={449} className={cn("h-7 w-auto shrink-0", className)} />
  );
}

/** Logotipo "ARCHRAY" (preto; invertido no tema escuro). */
export function BrandLogo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo.png" alt="ArchRay" width={587} height={89} className={cn("h-4 w-auto dark:invert", className)} />
  );
}
