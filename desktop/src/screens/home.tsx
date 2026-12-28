import { ArrowRight, Building2, FolderOpen, MapPin, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Route } from "../App";
import { Notice } from "../components/ui";
import { deleteProject, listProjects } from "../lib/store";
import type { Project } from "../lib/types";
import { useOpenFile } from "../lib/use-open-file";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Home({ go }: { go: (r: Route) => void }) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const file = useOpenFile(go);

  useEffect(() => {
    void listProjects().then(setProjects).catch((e) => setError((e as Error).message));
  }, []);

  const results = useMemo(() => {
    const t = norm(q.trim());
    return (projects ?? []).filter((p) => !t || norm(`${p.name} ${p.address}`).includes(t));
  }, [q, projects]);
  const open = (p?: Project) => p && go({ screen: "project", id: p.id });

  async function remove(p: Project) {
    if (!confirm(`Apagar "${p.name}" deste computador? As fotos e os danos marcados se perdem, a não ser que você tenha salvo o arquivo .archray.`)) return;
    await deleteProject(p.id);
    go({ screen: "home" });
  }

  return (
    <div className="flex min-h-svh flex-col justify-center px-6 py-12">
      <div className="mx-auto w-full max-w-[640px]">
        <div className="mb-5 text-center">
          <p className="mb-1.5 text-[13px] text-muted-foreground">Mapa de danos com IA, sem internet</p>
          <h1 className="font-serif text-[38px] leading-tight font-normal tracking-[-0.01em]">Qual imóvel vamos diagnosticar?</h1>
        </div>

        <form
          className="rounded-2xl border bg-card shadow-(--shadow-soft) transition-shadow focus-within:border-foreground/25 focus-within:shadow-(--shadow-focus)"
          onSubmit={(e) => {
            e.preventDefault();
            open(results[0]);
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busque um projeto ou endereço…" aria-label="Buscar projeto" className="block w-full bg-transparent px-5 pt-4 pb-6 text-[16px] outline-none placeholder:text-muted-foreground/80" />
          <div className="flex items-center gap-1.5 px-3 pb-3">
            <button type="button" onClick={() => go({ screen: "novo" })} className="flex h-9 items-center gap-1.5 rounded-full bg-muted px-3.5 text-[13.5px] hover:bg-accent">
              <Plus className="size-4 text-brand" /> Novo projeto
            </button>
            <button type="button" onClick={file.pick} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] text-muted-foreground hover:bg-muted hover:text-foreground">
              <FolderOpen className="size-4" /> Abrir .archray
            </button>
            <button type="submit" disabled={!results.length} aria-label="Abrir primeiro resultado" className="ml-auto grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30">
              <ArrowRight className="size-[18px]" />
            </button>
          </div>
        </form>
        {file.input}

        <div className="mt-6">
          {(error ?? file.error) && <Notice>{error ?? file.error}</Notice>}
          {projects && results.length === 0 && (
            <p className="text-center text-[14px] text-muted-foreground">
              {q ? "Nada encontrado." : "Nenhum projeto neste computador ainda."}{" "}
              {!q && (
                <button type="button" onClick={() => go({ screen: "novo" })} className="text-brand hover:underline">
                  Criar o primeiro projeto
                </button>
              )}
            </p>
          )}
          {results.length > 0 && (
            <>
              <p className="mb-2 flex items-center gap-1.5 px-1 text-[13px] text-muted-foreground">
                <Search className="size-3.5" /> {q ? plural(results.length, "resultado", "resultados") : "Projetos neste computador"}
              </p>
              <ul className="divide-y rounded-2xl border bg-card">
                {results.map((p) => {
                  const damages = p.vistas.reduce((s, v) => s + v.damages.filter((d) => d.status !== "recusado").length, 0);
                  return (
                    <li key={p.id} className="group flex items-center first:rounded-t-2xl last:rounded-b-2xl hover:bg-muted/60">
                      <button type="button" aria-label={`Abrir ${p.name}`} onClick={() => open(p)} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                          <Building2 className="size-4" />
                        </span>
                        <span className="grid min-w-0 flex-1 leading-tight">
                          <span className="truncate text-[15px]">{p.name}</span>
                          <span className="flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground">
                            {p.address && <MapPin className="size-3 shrink-0" />}
                            <span className="truncate">{p.address || new Date(p.updatedAt).toLocaleDateString("pt-BR")}</span>
                          </span>
                        </span>
                        <span className="text-[13px] text-muted-foreground tabular-nums">
                          {plural(p.vistas.length, "vista", "vistas")} · {plural(damages, "dano", "danos")}
                        </span>
                      </button>
                      <button type="button" onClick={() => void remove(p)} aria-label={`Apagar ${p.name}`} title="Apagar deste computador" className="mx-2 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground/60 hover:bg-muted hover:text-destructive">
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
