"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import type { NavItem } from "@/lib/hub/nav";
import { cn } from "@/lib/utils";
import { CAMPO_DOWNLOAD } from "@/lib/campo/release";
import { HubLogo } from "./brand";

/* eslint-disable @next/next/no-img-element */

type Card = { href: string; title: string; text: string; img: string; color?: string };
export type HeaderData = {
  access: { href: string; label: string };
  login: { href: string; label: string };
  audiences: NavItem[];
  audienceCards: Card[];
  cols: { label: string; items: NavItem[] }[];
  card: Card;
  learn: NavItem[];
};
type Key = "quem" | "plataforma" | "aprender";

/** Os dois círculos da marca, grandes e cortados pela borda da faixa. */
function Circles({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 52" aria-hidden className={cn("absolute inset-y-0 hidden h-full w-auto lg:block", className)}>
      <circle cx="82" cy="26" r="58" fill="#ff4400" />
      <circle cx="18" cy="26" r="58" fill="#ffc2ae" />
    </svg>
  );
}

/** Aviso, marca, três menus grandes, ações. Fica preso no topo. */
export function HubHeader({ data: d }: { data: HeaderData }) {
  const path = usePathname();
  const [open, setOpen] = useState<Key | null>(null);
  const [menu, setMenu] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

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

  const opened = useRef(0);

  const enter = (k: Key) => {
    clearTimeout(timer.current);
    if (open !== k) opened.current = performance.now();
    setOpen(k);
  };
  // pequena folga para o mouse atravessar do botão ao painel
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 140);
  };
  const close = () => setOpen(null);

  const trigger = (k: Key, label: string) => (
    <button
      type="button"
      aria-expanded={open === k}
      aria-controls={`painel-${k}`}
      onMouseEnter={() => enter(k)}
      onMouseLeave={leave}
      // o mouse já abriu ao passar: o clique logo em seguida não pode fechar
      onClick={() => setOpen(open === k && performance.now() - opened.current > 500 ? null : k)}
      className={cn("flex items-center gap-1.5 rounded-full px-3 py-2 whitespace-nowrap transition-colors xl:px-4", open === k && "bg-(--hub-orange) text-white")}
    >
      {label} <ChevronDown className={cn("size-4 transition-transform", open === k && "rotate-180")} />
    </button>
  );

  return (
    <>
      <div className="relative -mb-[14px] overflow-hidden bg-[#73162f] pb-[14px] text-white">
        <Circles className="left-0" />
        <Circles className="right-0 -scale-x-100" />
        <p className="relative flex min-h-[52px] items-center justify-center gap-4 px-5 py-2.5 text-[14.5px] leading-snug font-semibold sm:text-[16.5px]">
          <span>
            <span className="max-sm:hidden">Sem internet na obra? Use o HubScan no Windows</span>
            <span className="sm:hidden">
              Sem internet na obra?
              <br />
              Use o HubScan no Windows
            </span>
          </span>
          {/* no computador baixa direto; no celular leva à página, porque o programa é de Windows */}
          <a href={CAMPO_DOWNLOAD} className="shrink-0 rounded-full bg-(--hub-peach) px-4 py-2 text-[14px] font-bold text-[#73162f] hover:bg-white max-lg:hidden">
            Baixar
          </a>
          <Link href="/campo" className="shrink-0 rounded-full bg-(--hub-peach) px-4 py-2 text-[14px] font-bold text-[#73162f] hover:bg-white lg:hidden">
            Baixar
          </Link>
        </p>
      </div>
      <header className="sticky top-0 z-40 rounded-[14px] bg-white">
        <div className="flex h-[72px] items-center justify-between gap-4 px-5 max-[359px]:gap-2 max-[359px]:px-3 sm:px-6">
          <Link href="/" aria-label="HubScan, página inicial" className="flex min-h-11 shrink-0 items-center gap-2.5 xl:w-[230px]">
            <HubLogo className="h-[20px] sm:h-[21px]" />
          </Link>
          <nav
            ref={nav}
            aria-label="Principal"
            className="hidden items-center gap-0.5 text-[15.5px] font-semibold tracking-[-0.02em] lg:flex"
            onBlur={(e) => !nav.current?.contains(e.relatedTarget) && close()}
            onKeyDown={(e) => e.key === "Escape" && close()}
          >
            {trigger("quem", "Para quem")}
            {trigger("plataforma", "Plataforma")}
            {[
              ["/integracoes", "Integrações"],
              ["/planos", "Planos"],
            ].map(([href, label]) => (
              <Link key={href} href={href!} onMouseEnter={leave} aria-current={path === href ? "page" : undefined} className="rounded-full px-3 py-2 hover:bg-(--hub-mist) xl:px-4 aria-[current=page]:bg-(--hub-mist)">
                {label}
              </Link>
            ))}
            {trigger("aprender", "Aprender")}

            {open && (
              <div
                key={open}
                id={`painel-${open}`}
                onMouseEnter={() => enter(open)}
                onMouseLeave={leave}
                onClick={(e) => (e.target as HTMLElement).closest("a") && close()}
                className="hub-in absolute top-[68px] left-1/2 z-50 -translate-x-1/2 overflow-hidden rounded-[20px] bg-white shadow-[0_18px_50px_rgb(20_33_39/0.16)]"
                style={{ width: open === "aprender" ? 720 : 960, maxWidth: "calc(100vw - 48px)", translate: "-50% 0" }}
              >
                {open === "quem" && (
                  <div className="p-2.5">
                    <ul className="grid grid-cols-3 gap-1 rounded-[14px] bg-(--hub-mist) p-3">
                      {d.audiences.map((a) => (
                        <li key={a.href}>
                          <Link href={a.href} className="block h-full rounded-[10px] px-4 py-3 hover:bg-white">
                            <span className="hub-serif block text-[20px] leading-tight tracking-[-0.02em]">{a.label}</span>
                            <span className="mt-1 block text-[13px] leading-[1.35] font-medium text-(--hub-mute)">{a.hint}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-2.5 grid grid-cols-3 gap-2.5">
                      {d.audienceCards.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="group grid h-[142px] grid-cols-[1fr_88px] gap-3 rounded-[14px] p-3 pl-5" style={{ background: c.color }}>
                            <span className="flex flex-col py-2">
                              <span className="hub-serif text-[20px] leading-tight tracking-[-0.02em]">{c.title}</span>
                              <span className="mt-1 text-[13px] leading-[1.3]">{c.text}</span>
                              <span className="mt-auto grid size-8 place-items-center rounded-full bg-(--hub-orange) text-white">
                                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                              </span>
                            </span>
                            <img src={c.img} alt="" className="size-full rounded-[10px] object-cover" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {open === "plataforma" && (
                  <div className="grid grid-cols-[1fr_270px]">
                    <div className="grid grid-cols-3 gap-4 p-8">
                      {d.cols.map((c) => (
                        <div key={c.label}>
                          <p className="text-[15px] text-(--hub-mute)">{c.label}</p>
                          <ul className="mt-3 grid gap-0.5">
                            {c.items.map((it) => (
                              <li key={it.href}>
                                <Link href={it.href} className="hub-serif -mx-2 block rounded-[8px] px-2 py-1.5 text-[19px] leading-tight tracking-[-0.02em] hover:bg-(--hub-mist)">
                                  {it.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Link href={d.card.href} className="group relative bg-(--hub-violet) text-center">
                      <img src={d.card.img} alt="" className="h-[170px] w-full rounded-b-[14px] object-cover" />
                      <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-(--hub-ink) text-white">
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="hub-serif mt-5 block px-5 text-[21px] leading-tight tracking-[-0.02em]">{d.card.title}</span>
                      <span className="mx-auto mt-1 block max-w-[26ch] pb-7 text-[13.5px] leading-[1.35]">{d.card.text}</span>
                    </Link>
                  </div>
                )}
                {open === "aprender" && (
                  <div className="p-8">
                    <p className="text-[15px] text-(--hub-mute)">Aprender</p>
                    <ul className="mt-3 grid grid-cols-3 gap-x-4 gap-y-0.5">
                      {d.learn.map((it) => (
                        <li key={it.href}>
                          <Link href={it.href} className="hub-serif -mx-2 block rounded-[8px] px-2 py-1.5 text-[19px] leading-tight tracking-[-0.02em] hover:bg-(--hub-mist)">
                            {it.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </nav>
          <div className="flex items-center justify-end gap-2.5 xl:w-[230px]">
            <Link href={d.login.href} className="hidden border-b-[1.5px] border-(--hub-ink) px-3 py-2 text-[15.5px] font-semibold hover:border-(--hub-orange) sm:block">
              {d.login.label}
            </Link>
            <Link href={d.access.href} className="hub-btn hub-btn-sm">
              {d.access.label}
            </Link>
            <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="menu-celular" aria-label={menu ? "Fechar menu" : "Abrir menu"} className="grid size-10 place-items-center rounded-full border border-(--hub-line) lg:hidden">
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="menu-celular"
            aria-label="Menu"
            onClick={(e) => (e.target as HTMLElement).closest("a") && setMenu(false)}
            className="absolute inset-x-0 top-full h-[calc(100svh-72px)] overflow-y-auto bg-white px-5 pb-28 lg:hidden"
          >
            {[{ label: "Para quem", items: d.audiences }, ...d.cols, { label: "Aprender", items: d.learn }].map((g) => (
              <details key={g.label} className="group border-t border-(--hub-fog)">
                <summary className="hub-serif flex cursor-pointer list-none items-center justify-between py-5 text-[26px] [&::-webkit-details-marker]:hidden">
                  {g.label} <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
                </summary>
                <ul className="pb-5">
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link href={it.href} className="block py-2.5 text-[16.5px] font-medium">
                        {it.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
            {[
              ["/integracoes", "Integrações"],
              ["/planos", "Planos"],
            ].map(([href, label]) => (
              <Link key={href} href={href!} className="hub-serif block border-t border-(--hub-fog) py-5 text-[26px]">
                {label}
              </Link>
            ))}
            <Link href={d.login.href} className="hub-btn hub-btn-ghost mt-2 w-full">
              {d.login.label}
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
