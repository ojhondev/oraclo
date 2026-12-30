"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { ACCESS, LOGIN, NAV, type NavMenu } from "@/lib/hub/nav";
import { cn } from "@/lib/utils";
import { HubMark, HubWordmark } from "./brand";

/** Arcada em traço, nas pontas da faixa de aviso. */
function Arcade({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 52" aria-hidden className={cn("absolute bottom-0 hidden h-full w-auto lg:block", className)} fill="none">
      <path d="M0 52V30a22 22 0 0 1 44 0v22z" fill="#ff4400" />
      <path d="M50 52V30a22 22 0 0 1 44 0v22z" fill="#fff" />
      <path d="M100 52V30a22 22 0 0 1 44 0v22z" fill="#142127" />
      <path d="M150 52V30a22 22 0 0 1 44 0v22z" fill="#ffd5c2" />
      <path d="M0 5h200" stroke="#142127" strokeWidth="2" />
    </svg>
  );
}

function Drop({ menu, path }: { menu: NavMenu; path: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  if (!menu.items) {
    return (
      <Link href={menu.href!} aria-current={path === menu.href ? "page" : undefined} className="rounded-full px-4 py-2 hover:bg-(--hub-mist) aria-[current=page]:bg-(--hub-mist)">
        {menu.label}
      </Link>
    );
  }
  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex items-center gap-1.5 rounded-full px-4 py-2 hover:bg-(--hub-mist)">
        {menu.label} <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-3">
          <ul className="hub-in w-[310px] rounded-[20px] border border-(--hub-line) bg-white p-2.5">
            {menu.items.map((it) => (
              <li key={it.href}>
                <Link href={it.href} onClick={() => setOpen(false)} className="block rounded-[12px] px-4 py-3 hover:bg-(--hub-mist)">
                  <span className="block text-[15.5px] leading-tight">{it.label}</span>
                  {it.hint && <span className="mt-1 block text-[13.5px] leading-snug font-normal text-(--hub-mute)">{it.hint}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Aviso, marca à esquerda, menu no centro e ações à direita. Fica preso no topo. */
export function HubHeader() {
  const path = usePathname();
  const [menu, setMenu] = useState(false);

  // com o menu do celular aberto, a página de trás não rola e Esc fecha
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);

  return (
    <>
      <div className="relative overflow-hidden bg-(--hub-sky)">
        <Arcade className="left-0" />
        <Arcade className="right-0 -scale-x-100" />
        <p className="flex min-h-[52px] items-center justify-center gap-4 px-5 py-2.5 text-center text-[14.5px] leading-snug font-medium sm:text-[17px]">
          Estamos abrindo o HubScan por convite.
          <Link href={ACCESS.href} className="shrink-0 rounded-full bg-white px-4 py-2 text-[12.5px] font-bold tracking-[0.02em] uppercase hover:bg-(--hub-ink) hover:text-white">
            Pedir convite
          </Link>
        </p>
      </div>
      <header className="sticky top-0 z-40 rounded-b-[14px] bg-white">
        <div className="flex h-[72px] items-center justify-between gap-4 px-5 sm:px-6">
          <Link href="/" aria-label="HubScan, página inicial" className="flex items-center gap-2.5 lg:w-[250px]">
            <HubMark className="h-[25px]" />
            <HubWordmark />
          </Link>
          <nav aria-label="Principal" className="hidden items-center text-[15.5px] font-semibold tracking-[-0.02em] lg:flex">
            {NAV.map((m) => (
              <Drop key={m.label} menu={m} path={path} />
            ))}
          </nav>
          <div className="flex items-center justify-end gap-2.5 lg:w-[250px]">
            <Link href={LOGIN.href} className="hidden border-b-[1.5px] border-(--hub-ink) px-3 py-2 text-[15.5px] font-semibold hover:border-(--hub-orange) sm:block">
              {LOGIN.label}
            </Link>
            <Link href={ACCESS.href} className="hub-btn hub-btn-sm">
              {ACCESS.label}
            </Link>
            <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="menu-celular" aria-label={menu ? "Fechar menu" : "Abrir menu"} className="grid size-10 place-items-center rounded-full border border-(--hub-line) lg:hidden">
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav id="menu-celular" aria-label="Menu" className="absolute inset-x-0 top-full h-[calc(100svh-72px)] overflow-y-auto bg-white px-5 pb-28 lg:hidden">
            {NAV.map((m) => (
              <div key={m.label} className="border-t border-(--hub-fog) py-5">
                {m.items ? (
                  <>
                    <p className="hub-serif text-[26px]">{m.label}</p>
                    <ul className="mt-2">
                      {m.items.map((it) => (
                        <li key={it.href}>
                          <Link href={it.href} onClick={() => setMenu(false)} className="block py-2.5 text-[16.5px] font-medium">
                            {it.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Link href={m.href!} onClick={() => setMenu(false)} className="hub-serif block text-[26px]">
                    {m.label}
                  </Link>
                )}
              </div>
            ))}
            <Link href={LOGIN.href} className="hub-btn hub-btn-ghost w-full">
              {LOGIN.label}
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
