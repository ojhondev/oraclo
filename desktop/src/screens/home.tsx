import { FolderOpen, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Route } from "../App";
import { Header } from "../components/header";
import { unpackProject } from "../lib/archray-file";
import { deleteProject, getProject, listProjects, saveProject } from "../lib/store";
import { uid, type Project } from "../lib/types";

export function Home({ go }: { go: (r: Route) => void }) {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = () => listProjects().then(setProjects).catch((e) => setError((e as Error).message));
  useEffect(() => {
    void reload();
  }, []);

  async function create() {
    if (!name.trim()) return;
    const p: Project = { id: uid(), name: name.trim(), address: address.trim(), createdAt: Date.now(), updatedAt: Date.now(), vistas: [] };
    await saveProject(p);
    go({ screen: "project", id: p.id });
  }

  async function openFile(f: File) {
    setError(null);
    try {
      const p = await unpackProject(f);
      const existing = await getProject(p.id);
      if (existing && !confirm(`O projeto "${existing.name}" já está neste computador. Substituir pela versão do arquivo?`)) return;
      await saveProject(p);
      go({ screen: "project", id: p.id });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(p: Project) {
    if (!confirm(`Apagar "${p.name}" deste computador? As fotos e os danos marcados se perdem, a não ser que você tenha salvo o arquivo .archray.`)) return;
    await deleteProject(p.id);
    void reload();
  }

  return (
    <div className="min-h-full">
      <Header />
      <main className="px-4 py-8 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-[32px] leading-tight">Projetos neste computador</h1>
            <p className="mt-1 text-[15px] text-muted-foreground">Retifique fachadas e procure danos com IA em qualquer lugar, sem internet. Depois leve o arquivo .archray para o site.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
              <FolderOpen className="size-4" /> Abrir .archray
            </button>
            <button className="btn-brand" onClick={() => setCreating(true)}>
              <Plus className="size-4" /> Novo projeto
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".archray,application/zip"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void openFile(f);
            }}
          />
        </div>

        {error && <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-[14px] text-destructive">{error}</p>}

        {creating && (
          <form
            className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void create();
            }}
          >
            <label className="grid gap-1 text-[13px] text-muted-foreground">
              Nome do imóvel
              <input className="field" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Igreja do Carmo" />
            </label>
            <label className="grid gap-1 text-[13px] text-muted-foreground">
              Endereço (opcional)
              <input className="field" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, cidade" />
            </label>
            <button className="btn-primary" disabled={!name.trim()}>
              Criar e adicionar fotos
            </button>
          </form>
        )}

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {projects?.map((p) => {
            const damages = p.vistas.reduce((s, v) => s + v.damages.filter((d) => d.status !== "recusado").length, 0);
            return (
              <li key={p.id} className="group relative rounded-2xl border border-border bg-card p-5 transition-colors hover:border-brand">
                <button className="absolute inset-0 rounded-2xl" aria-label={`Abrir ${p.name}`} onClick={() => go({ screen: "project", id: p.id })} />
                <p className="truncate text-[16px] font-medium">{p.name}</p>
                <p className="truncate text-[13px] text-muted-foreground">{p.address || "Sem endereço"}</p>
                <p className="mt-4 text-[13px] text-muted-foreground">
                  {p.vistas.length} {p.vistas.length === 1 ? "vista" : "vistas"} · {damages} {damages === 1 ? "dano" : "danos"} · {new Date(p.updatedAt).toLocaleDateString("pt-BR")}
                </p>
                <button onClick={() => void remove(p)} className="absolute top-4 right-4 z-10 rounded-full p-1.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-muted hover:text-destructive" aria-label="Apagar projeto">
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
        {projects?.length === 0 && !creating && (
          <div className="mt-10 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
            <p className="text-[16px]">Nenhum projeto ainda.</p>
            <p className="mt-1 text-[14px] text-muted-foreground">Comece por um novo projeto ou abra um arquivo .archray.</p>
          </div>
        )}
      </main>
    </div>
  );
}
