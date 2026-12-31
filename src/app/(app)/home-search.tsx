"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, ImageIcon, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/page-header";

export type HomeSite = {
  id: string;
  name: string;
  kind: string;
  city: string | null;
  state: string | null;
  protection: string | null;
  inspection: { late: boolean; label: string } | null;
  elementCount: number;
  damageCount: number;
};
export type HomeMap = { id: string; siteId: string; name: string; siteName: string; damageCount: number };

type Mode = "bens" | "mapas";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function HomeSearch({ sites, maps, canEdit, autoFocus, initialQuery }: { sites: HomeSite[]; maps: HomeMap[]; canEdit: boolean; autoFocus: boolean; initialQuery: string }) {
  const [q, setQ] = useState(initialQuery);
  const [mode, setMode] = useState<Mode>("bens");
  const router = useRouter();

  const results = useMemo(() => {
    const t = norm(q.trim());
    if (mode === "bens") {
      return sites
        .filter((s) => !t || norm(`${s.name} ${s.kind} ${s.city ?? ""} ${s.state ?? ""} ${s.protection ?? ""}`).includes(t))
        .map((s) => ({ key: s.id, href: `/bens/${s.id}`, title: s.name, sub: [s.kind, [s.city, s.state].filter(Boolean).join(" · ")].filter(Boolean).join(", "), meta: `${s.damageCount} ${s.damageCount === 1 ? "dano" : "danos"}`, protection: s.protection, inspection: s.inspection }));
    }
    return maps
      .filter((m) => !t || norm(`${m.name} ${m.siteName}`).includes(t))
      .map((m) => ({ key: m.id, href: `/bens/${m.siteId}/ortofotos/${m.id}`, title: m.name, sub: m.siteName, meta: `${m.damageCount} ${m.damageCount === 1 ? "dano" : "danos"}`, protection: null, inspection: null }));
  }, [q, mode, sites, maps]);

  function submit() {
    if (results[0]) router.push(results[0].href);
  }

  const empty = q ? "Nada encontrado com esse nome" : mode === "bens" ? "Nenhum projeto ainda" : "Nenhum mapa de danos ainda";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] leading-6 font-semibold">{mode === "bens" ? "Seus projetos" : "Mapas de danos"}</h2>
        {canEdit && (
          <Button asChild>
            <Link href="/bens/novo">
              <Plus /> Novo projeto
            </Link>
          </Button>
        )}
      </div>

      <div data-tour="busca" className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex max-sm:w-full" role="group" aria-label="O que buscar">
          <ModeChip active={mode === "bens"} onClick={() => setMode("bens")}>Projetos</ModeChip>
          <ModeChip active={mode === "mapas"} onClick={() => setMode("mapas")}>Mapas de danos</ModeChip>
        </div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex h-10 min-w-0 flex-1 basis-[16rem] items-center gap-2 rounded-md border border-field bg-background px-3 focus-within:border-ring focus-within:shadow-(--shadow-focus) lg:h-8"
        >
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            autoFocus={autoFocus}
            onChange={(e) => setQ(e.target.value)}
            aria-label={mode === "bens" ? "Buscar projeto" : "Buscar mapa de danos"}
            placeholder={mode === "bens" ? "Busque pelo nome ou pela cidade" : "Busque pelo mapa ou pelo projeto"}
            className="h-full min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
        </form>
      </div>

      <div className="mt-4">
        {results.length === 0 ? (
          <EmptyState icon={mode === "bens" ? Building2 : ImageIcon} title={empty}>
            {q
              ? "Confira a grafia ou busque pela cidade."
              : mode === "bens"
                ? "Crie o primeiro projeto e mande uma foto da fachada."
                : "Abra um projeto e crie uma vista para apontar os danos."}
            {canEdit && mode === "bens" && !q && (
              <div className="mt-4">
                <Button asChild>
                  <Link href="/bens/novo">Criar o primeiro projeto</Link>
                </Button>
              </div>
            )}
          </EmptyState>
        ) : (
          <>
            <p className="sr-only" role="status">
              {results.length} {results.length === 1 ? "resultado" : "resultados"}
            </p>
            <div aria-hidden className="hidden h-9 items-center gap-4 border-b px-2 text-[13px] font-medium text-muted-foreground md:flex">
              <span className="flex-1">Nome</span>
              {mode === "bens" && <span className="w-44">Situação</span>}
              <span className="w-24">Danos</span>
              <span className="w-4" />
            </div>
            <ul>
              {results.slice(0, 12).map((r) => (
                <li key={r.key} className="min-w-0">
                  <Link href={r.href} className="group flex min-h-16 items-center gap-3 border-b px-2 py-2.5 transition-colors hover:bg-muted md:gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl border bg-background text-brand">
                      {mode === "bens" ? <Building2 className="size-[18px]" /> : <ImageIcon className="size-[18px]" />}
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-[14px] leading-5 font-semibold">{r.title}</span>
                      <span className="truncate text-[13px] leading-[18px] text-muted-foreground">
                        {r.sub}
                        <span className="md:hidden"> · {r.meta}</span>
                      </span>
                    </span>
                    {mode === "bens" && (
                      <span className="flex w-44 flex-wrap gap-1.5 text-[12px] leading-[18px] font-medium max-md:hidden">
                        {r.inspection && <span className={cn("rounded-sm px-1.5", r.inspection.late ? "bg-destructive/10 text-destructive" : "bg-peach")}>{r.inspection.label}</span>}
                        {r.protection && <span className="max-w-full truncate rounded-sm border border-input px-1.5">{r.protection}</span>}
                      </span>
                    )}
                    <span className="w-24 text-[14px] tabular-nums max-md:hidden">{r.meta}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
            {results.length > 12 && <p className="mt-3 text-[14px] text-muted-foreground">Mostrando 12 de {results.length}. Use a busca para achar os outros.</p>}
          </>
        )}
      </div>
    </div>
  );
}

function ModeChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative -ml-px flex h-10 flex-1 items-center justify-center border px-3 text-[14px] font-medium whitespace-nowrap transition-colors first:ml-0 first:rounded-l-md last:rounded-r-md lg:h-8",
        active ? "z-10 border-primary-line bg-primary-soft text-primary" : "bg-background hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}
