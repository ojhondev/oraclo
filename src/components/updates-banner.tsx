"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Info, X } from "lucide-react";

const KEY = "archray:atualizacao-vista";

/**
 * Faixa discreta com a novidade mais recente da plataforma. Some ao fechar (lembrado neste
 * aparelho, por post) e não aparece no editor de danos, que precisa da tela livre.
 */
export function UpdatesBanner({ slug, text }: { slug: string; text: string }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(KEY);
    } catch {
      // armazenamento bloqueado: mostra mesmo assim
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê o navegador só depois de montar
    setShow(seen !== slug);
  }, [slug]);

  if (!show || /\/ortofotos\/(?!nova)[^/]+$/.test(pathname)) return null;

  function dismiss() {
    setShow(false);
    try {
      localStorage.setItem(KEY, slug);
    } catch {
      // sem armazenamento: volta a aparecer na próxima visita
    }
  }

  return (
    <div className="flex items-center gap-3 bg-info px-4 py-1.5 text-[14px] sm:px-6">
      <Info className="size-4 shrink-0 fill-[#3960c1] text-white" aria-label="Novidade" />
      <Link href={`/index/${slug}`} onClick={dismiss} className="group flex min-w-0 items-center gap-1.5 underline decoration-foreground/40 hover:decoration-foreground hover:underline-offset-4">
        <span className="truncate">{text}</span>
        <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <button onClick={dismiss} aria-label="Fechar aviso de atualizações" className="ml-auto grid size-9 lg:size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-foreground/10 hover:text-foreground">
        <X className="size-4" />
      </button>
    </div>
  );
}
