import { Camera, Check, Download, ScanSearch, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Route } from "../App";
import { Header } from "../components/header";
import { saveArchray } from "../lib/archray-file";
import { getProject, saveProject } from "../lib/store";
import { useObjectUrl } from "../lib/use-object-url";
import { uid, type Project, type Vista } from "../lib/types";

async function imageSize(f: Blob): Promise<[number, number]> {
  const b = await createImageBitmap(f, { imageOrientation: "from-image" });
  const s: [number, number] = [b.width, b.height];
  b.close();
  return s;
}

/** Próximo passo de uma vista: uma ação clara por vez. */
function vistaStep(v: Vista) {
  if (!v.rect) return { label: "Marcar medidas", tone: "brand" as const };
  if (v.detectedAt === null) return { label: "Procurar danos", tone: "brand" as const };
  const n = v.damages.filter((d) => d.status !== "recusado").length;
  const pending = v.damages.filter((d) => d.status === "sugerido").length;
  if (pending) return { label: `Revisar ${pending} ${pending === 1 ? "sugestão" : "sugestões"}`, tone: "brand" as const };
  return { label: `${n} ${n === 1 ? "dano" : "danos"}`, tone: "done" as const };
}

function Thumb({ v }: { v: Vista }) {
  const url = useObjectUrl(v.rectified ?? v.photo);
  return url ? <img src={url} alt="" className="aspect-[4/3] w-full rounded-t-2xl bg-canvas object-contain" /> : <div className="aspect-[4/3] w-full rounded-t-2xl bg-canvas" />;
}

export function ProjectView({ id, go }: { id: string; go: (r: Route) => void }) {
  const [p, setP] = useState<Project | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void getProject(id).then((x) => (x ? setP(x) : go({ screen: "home" })));
  }, [id, go]);

  if (!p) return null;

  async function addPhotos(files: File[]) {
    if (!p) return;
    setBusy("Lendo as fotos");
    try {
      const vistas: Vista[] = [];
      for (const f of files) {
        vistas.push({
          id: uid(),
          name: f.name.replace(/\.[^.]+$/, ""),
          createdAt: Date.now(),
          photo: f,
          photoName: f.name,
          photoSize: await imageSize(f),
          rect: null,
          rectified: null,
          damages: [],
          detectedAt: null,
          engines: [],
        });
      }
      const next = await saveProject({ ...p, vistas: [...p.vistas, ...vistas] });
      setP(next);
      if (vistas.length === 1) go({ screen: "vista", projectId: p.id, vistaId: vistas[0]!.id });
    } catch (e) {
      setMsg({ ok: false, text: `Não foi possível ler a foto: ${(e as Error).message}` });
    } finally {
      setBusy(null);
    }
  }

  async function removeVista(v: Vista) {
    if (!p || !confirm(`Tirar a vista "${v.name}" do projeto?`)) return;
    setP(await saveProject({ ...p, vistas: p.vistas.filter((x) => x.id !== v.id) }));
  }

  async function exportFile() {
    if (!p) return;
    setBusy("Montando o arquivo .archray");
    setMsg(null);
    try {
      const name = await saveArchray(p);
      if (name) setMsg({ ok: true, text: `Arquivo ${name} salvo. Quando tiver internet, abra-o em archray.com.br/bens/importar.` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const next = p.vistas.find((v) => vistaStep(v).tone === "brand");
  const allDone = p.vistas.length > 0 && !next;

  return (
    <div className="min-h-full">
      <Header back={{ label: "Projetos", onClick: () => go({ screen: "home" }) }} title={p.name}>
        <button className="btn-ghost" disabled={!p.vistas.length || !!busy} onClick={() => void exportFile()}>
          <Download className="size-4" /> Salvar .archray
        </button>
      </Header>
      <main className="px-4 py-8 sm:px-6 lg:px-10">
        <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] tracking-wide text-muted-foreground uppercase">Próximo passo</p>
            <p className="mt-1 text-[18px]">
              {!p.vistas.length
                ? "Adicione as fotos de frente das fachadas"
                : next
                  ? `${vistaStep(next).label} em "${next.name}"`
                  : "Tudo revisado: salve o arquivo .archray para levar ao site"}
            </p>
          </div>
          {!p.vistas.length || allDone ? (
            allDone ? (
              <button className="btn-brand" disabled={!!busy} onClick={() => void exportFile()}>
                <Download className="size-4" /> Salvar .archray
              </button>
            ) : (
              <button className="btn-brand" disabled={!!busy} onClick={() => fileRef.current?.click()}>
                <Camera className="size-4" /> Adicionar fotos
              </button>
            )
          ) : (
            <button className="btn-brand" onClick={() => go({ screen: "vista", projectId: p.id, vistaId: next!.id })}>
              <ScanSearch className="size-4" /> Continuar
            </button>
          )}
        </section>

        {busy && <p className="mt-4 text-[14px] text-muted-foreground">{busy}…</p>}
        {msg && <p className={`mt-4 rounded-lg px-3 py-2 text-[14px] ${msg.ok ? "bg-brand-soft text-foreground" : "bg-destructive/10 text-destructive"}`}>{msg.text}</p>}

        <div className="mt-8 flex items-center gap-3">
          <h2 className="text-[17px] font-medium">Vistas</h2>
          {p.vistas.length > 0 && (
            <button className="btn-ghost ml-auto py-1.5" disabled={!!busy} onClick={() => fileRef.current?.click()}>
              <Camera className="size-4" /> Adicionar fotos
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            const fs = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (fs.length) void addPhotos(fs);
          }}
        />
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {p.vistas.map((v) => {
            const st = vistaStep(v);
            return (
              <li key={v.id} className="group relative rounded-2xl border border-border bg-card transition-colors hover:border-brand">
                <button className="absolute inset-0 z-0 rounded-2xl" aria-label={`Abrir ${v.name}`} onClick={() => go({ screen: "vista", projectId: p.id, vistaId: v.id })} />
                <Thumb v={v} />
                <div className="flex items-center gap-2 p-4">
                  <span className="min-w-0 flex-1 truncate text-[15px]">{v.name}</span>
                  <span className={`chip ${st.tone === "done" ? "bg-muted text-muted-foreground" : "bg-brand-soft text-brand"}`}>
                    {st.tone === "done" && <Check className="size-3" />} {st.label}
                  </span>
                </div>
                <button onClick={() => void removeVista(v)} className="absolute top-3 right-3 z-10 rounded-full bg-background/80 p-1.5 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive" aria-label="Tirar vista">
                  <Trash2 className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
