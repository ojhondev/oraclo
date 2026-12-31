"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { BetaBadge } from "@/components/beta-badge";

export type SubItem = { href: string; label: string; icon: React.ReactNode; active: boolean; count?: number; beta?: boolean };

const KEY = "hubscan:coluna-fechada";

/**
 * Segunda coluna: as seções da área em que a pessoa está. No computador é uma coluna ao lado do menu,
 * que recolhe; no celular vira uma fila de abas com sublinhado laranja.
 */
export function SubNav({ title, items, footer, tour, children }: { title: string; items: SubItem[]; footer?: SubItem[]; tour?: string; children?: React.ReactNode }) {
  const [closed, setClosed] = useState(false);
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lê o navegador só depois de montar
      setClosed(localStorage.getItem(KEY) === "1");
    } catch {}
  }, []);
  const current = [...items, ...(footer ?? [])].find((i) => i.active)?.href;
  useEffect(() => {
    // no celular, traz a aba atual para dentro da tela sem mexer na rolagem da página
    const box = tabs.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && el) box.scrollLeft = el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2;
  }, [current]);
  const toggle = () => {
    setClosed((c) => {
      try {
        localStorage.setItem(KEY, c ? "0" : "1");
      } catch {}
      return !c;
    });
  };

  const row = (i: SubItem) => (
    <Link
      key={i.href}
      href={i.href}
      aria-current={i.active ? "page" : undefined}
      className={cn(
        "flex h-8 items-center gap-2 rounded-md px-3 text-[14px] transition-colors [&_svg]:size-4 [&_svg]:shrink-0",
        i.active ? "bg-accent font-semibold [&_svg]:text-brand" : "text-foreground/85 hover:bg-accent [&_svg]:text-muted-foreground",
      )}
    >
      {i.icon}
      <span className="min-w-0 flex-1 truncate">{i.label}</span>
      {i.beta && <BetaBadge />}
      {i.count != null && i.count > 0 && <span className="text-[13px] font-normal text-muted-foreground tabular-nums">{i.count}</span>}
    </Link>
  );

  return (
    <>
      <nav ref={tabs} aria-label={title} data-tour={tour ? `${tour}-celular` : undefined} className="no-scrollbar relative flex shrink-0 gap-1 overflow-x-auto border-b px-4 pt-2 lg:hidden print:hidden">
        {[...items, ...(footer ?? [])].map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={i.active ? "page" : undefined}
            className={cn(
              "flex h-11 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2.5 text-[14px] whitespace-nowrap [&_svg]:size-4",
              i.active ? "border-brand font-semibold" : "font-medium text-muted-foreground",
            )}
          >
            {i.icon}
            {i.label}
            {i.count != null && i.count > 0 && <span className="text-[13px] font-normal tabular-nums">{i.count}</span>}
          </Link>
        ))}
      </nav>
      {closed ? (
        <div className="sticky top-12 hidden h-[calc(100svh-3rem)] w-10 shrink-0 justify-center border-r bg-column pt-4 lg:flex print:hidden">
          <button type="button" onClick={toggle} aria-label={`Abrir a coluna ${title}`} title="Abrir a coluna" className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
            <PanelLeft className="size-4" />
          </button>
        </div>
      ) : (
        <aside data-tour={tour} data-app-column className="sticky top-12 hidden h-[calc(100svh-3rem)] w-[232px] shrink-0 flex-col border-r bg-column lg:flex print:hidden">
          <div className="flex items-start gap-2 pt-5 pr-3 pb-3 pl-5">
            <p className="h-display line-clamp-3 min-w-0 flex-1 text-[20px] leading-6 break-words">{title}</p>
            <button type="button" onClick={toggle} aria-label="Recolher a coluna" title="Recolher a coluna" className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
              <PanelLeft className="size-4" />
            </button>
          </div>
          <nav aria-label={title} className="thin-scroll grid min-h-0 flex-1 content-start gap-1 overflow-y-auto px-2 pb-4">
            {items.map(row)}
            {children}
          </nav>
          {footer && footer.length > 0 && <div className="grid gap-1 border-t p-2">{footer.map(row)}</div>}
        </aside>
      )}
    </>
  );
}
