import { Building2, FolderOpen, MapPin, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Route } from "../App";
import { Badge, Button, cx, EmptyState, Notice } from "../components/ui";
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
    if (!confirm(`Apagar "${p.name}" deste computador? As fotos e os danos marcados se perdem, a não ser que você tenha salvo o arquivo de campo.`)) return;
    await deleteProject(p.id);
    go({ screen: "home" });
  }

  return (
    <div className="px-8 pt-10 pb-12 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="label mb-1">Mapa de danos com IA, sem internet</p>
          <h1 className="h-display max-w-[14ch] text-[clamp(44px,5vw,68px)]">Qual imóvel vamos diagnosticar?</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" variant="outline" onClick={file.pick}>
            <FolderOpen /> Abrir arquivo
          </Button>
          <Button size="lg" variant="brand" onClick={() => go({ screen: "novo" })}>
            <Plus /> Novo projeto
          </Button>
        </div>
      </div>
      {file.input}

      {(projects?.length ?? 0) > 0 && (
        <form
          className="mt-9 flex h-14 items-center gap-3 rounded-full border border-input px-5 focus-within:border-foreground focus-within:shadow-(--shadow-focus)"
          onSubmit={(e) => {
            e.preventDefault();
            open(results[0]);
          }}
        >
          <Search className="size-[18px] text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busque um projeto ou endereço" aria-label="Buscar projeto" className="h-full w-full bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" />
        </form>
      )}

      <div className="mt-8">
        {(error ?? file.error) && <Notice>{error ?? file.error}</Notice>}
        {projects && results.length === 0 && (
          <EmptyState icon={Building2} title={q ? "Nada encontrado" : "Nenhum projeto neste computador ainda"}>
            {q ? "Tente outro nome ou endereço." : "Crie um projeto, adicione as fotos da fachada e deixe a IA procurar os danos."}
          </EmptyState>
        )}
        {results.length > 0 && (
          <>
            <p className="label mb-3">{q ? plural(results.length, "resultado", "resultados") : "Projetos neste computador"}</p>
            <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
              {results.map((p, i) => {
                const damages = p.vistas.reduce((s, v) => s + v.damages.filter((d) => d.status !== "recusado").length, 0);
                return (
                  <li key={p.id} className="flex min-w-0 items-center rounded-3xl border transition-colors hover:border-foreground">
                    <button type="button" aria-label={`Abrir ${p.name}`} onClick={() => open(p)} className="flex min-w-0 flex-1 items-center gap-4 py-5 pl-5 text-left">
                      <span className={cx("grid size-14 shrink-0 place-items-center rounded-2xl", ["bg-sky", "bg-lilac", "bg-peach", "bg-mint"][i % 4])}>
                        <Building2 className="size-5" />
                      </span>
                      <span className="grid min-w-0 flex-1 gap-1">
                        <span className="truncate text-[17px] leading-tight font-semibold tracking-[-0.02em]">{p.name}</span>
                        <span className="flex min-w-0 items-center gap-1 text-[14px] text-muted-foreground">
                          {p.address && <MapPin className="size-3.5 shrink-0" />}
                          <span className="truncate">{p.address || new Date(p.updatedAt).toLocaleDateString("pt-BR")}</span>
                        </span>
                        <span className="mt-1 flex gap-1.5">
                          <Badge>{plural(p.vistas.length, "vista", "vistas")}</Badge>
                          <Badge>{plural(damages, "dano", "danos")}</Badge>
                        </span>
                      </span>
                    </button>
                    <button type="button" onClick={() => void remove(p)} aria-label={`Apagar ${p.name}`} title="Apagar deste computador" className="mx-3 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive">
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
  );
}
