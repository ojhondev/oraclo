"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, CalendarClock, FolderOpen, ImageIcon, Plus, Search, ShieldCheck } from "lucide-react";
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

/** Cores suaves que se alternam nos cartões, como no site. */
const TINTS = ["bg-sky", "bg-lilac", "bg-peach", "bg-mint", "bg-sand", "bg-peri"];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function HomeSearch({ orgName, sites, maps, canEdit, autoFocus }: { orgName: string; sites: HomeSite[]; maps: HomeMap[]; canEdit: boolean; autoFocus: boolean }) {
  const [q, setQ] = useState("");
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
      <div className="flex flex-wrap items-end gap-x-6 gap-y-6">
        <div className="min-w-0 flex-1 sm:basis-[24rem]">
          <p className="label mb-2">{orgName}</p>
          <h1 className="h-display max-w-[16ch] text-[clamp(38px,5vw,72px)]">Qual imóvel vamos diagnosticar?</h1>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2 max-sm:w-full">
            <Button size="lg" variant="outline" className="max-sm:order-2 max-sm:w-full" asChild>
              <Link href="/bens/importar" title="Abrir arquivo do programa de campo (.archray)">
                <FolderOpen /> Abrir arquivo de campo
              </Link>
            </Button>
            <Button size="lg" variant="brand" className="max-sm:w-full" asChild>
              <Link href="/bens/novo">
                <Plus /> Novo projeto
              </Link>
            </Button>
          </div>
        )}
      </div>

      <div data-tour="busca" className="mt-8 flex flex-wrap items-center gap-3">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex h-14 min-w-0 flex-1 basis-[20rem] items-center gap-3 rounded-full border border-input bg-card pr-2 pl-5 focus-within:border-foreground focus-within:shadow-(--shadow-focus)"
        >
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            autoFocus={autoFocus}
            onChange={(e) => setQ(e.target.value)}
            aria-label={mode === "bens" ? "Buscar projeto" : "Buscar mapa de danos"}
            placeholder={mode === "bens" ? "Busque pelo nome ou pela cidade" : "Busque pelo mapa ou pelo projeto"}
            className="h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground"
          />
          {q && results.length > 0 && (
            <button type="submit" aria-label="Abrir o primeiro resultado" className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="size-5" />
            </button>
          )}
        </form>
        <div className="flex h-14 items-center rounded-full bg-muted p-1.5 max-sm:w-full" role="group" aria-label="O que buscar">
          <ModeChip active={mode === "bens"} onClick={() => setMode("bens")} icon={Building2}>Projetos</ModeChip>
          <ModeChip active={mode === "mapas"} onClick={() => setMode("mapas")} icon={ImageIcon}>Mapas de danos</ModeChip>
        </div>
      </div>

      <div className="mt-8">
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
            <p className="label mb-3" role="status">
              {q ? `${results.length} ${results.length > 1 ? "resultados" : "resultado"}` : mode === "bens" ? "Seus projetos" : "Mapas de danos recentes"}
            </p>
            <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {results.slice(0, 12).map((r, i) => (
                <li key={r.key} className="min-w-0">
                  <Link href={r.href} className="group flex h-full items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground">
                    <span className={cn("grid size-14 shrink-0 place-items-center rounded-xl", TINTS[i % TINTS.length])}>
                      {mode === "bens" ? <Building2 className="size-6" /> : <ImageIcon className="size-6" />}
                    </span>
                    <span className="grid min-w-0 flex-1 gap-1">
                      <span className="truncate text-[18px] leading-tight font-semibold tracking-[-0.025em]">{r.title}</span>
                      <span className="truncate text-[14.5px] text-muted-foreground">{r.sub}</span>
                      <span className="flex flex-wrap items-center gap-1.5 pt-1 text-[13.5px]">
                        <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium tabular-nums">{r.meta}</span>
                        {r.protection && (
                          <span className="inline-flex min-w-0 items-center gap-1 rounded-full border px-2.5 py-0.5">
                            <ShieldCheck className="size-3.5 shrink-0" /> <span className="truncate">{r.protection}</span>
                          </span>
                        )}
                        {r.inspection && (
                          <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium", r.inspection.late ? "bg-destructive/10 text-destructive" : "bg-sand")}>
                            <CalendarClock className="size-3.5" /> {r.inspection.label}
                          </span>
                        )}
                      </span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
            {results.length > 12 && <p className="mt-3 text-[14.5px] text-muted-foreground">Mostrando 12 de {results.length}. Use a busca para achar os outros.</p>}
          </>
        )}
      </div>
    </div>
  );
}

function ModeChip({ active, onClick, icon: Icon, children }: { active: boolean; onClick: () => void; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      {children}
    </button>
  );
}
