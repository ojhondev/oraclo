import { ArrowRight, Camera, Check, Download, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Route } from "../App";
import { Badge, Button, cx, EmptyState, Notice, PageHeader, Section } from "../components/ui";
import { saveCampoFile } from "../lib/campo-file";
import { getProject, saveProject } from "../lib/store";
import { useObjectUrl } from "../lib/use-object-url";
import { uid, type Project, type Vista } from "../lib/types";

async function imageSize(f: Blob): Promise<[number, number]> {
  const b = await createImageBitmap(f, { imageOrientation: "from-image" });
  const s: [number, number] = [b.width, b.height];
  b.close();
  return s;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Próximo passo de uma vista: uma ação clara por vez. */
function vistaStep(v: Vista): { stage: "medidas" | "danos" | "pronta"; label: string } {
  if (!v.rect) return { stage: "medidas", label: "Marcar medidas" };
  if (v.detectedAt === null) return { stage: "danos", label: "Procurar danos" };
  const pending = v.damages.filter((d) => d.status === "sugerido").length;
  if (pending) return { stage: "danos", label: `Revisar ${plural(pending, "sugestão", "sugestões")}` };
  return { stage: "pronta", label: "Revisada" };
}

function Thumb({ v }: { v: Vista }) {
  const url = useObjectUrl(v.rectified ?? v.photo);
  return url ? <img src={url} alt="" className="size-full object-contain" /> : null;
}

/** Jornada do levantamento, no desenho da jornada do projeto no site. */
const STEPS = ["Fotos", "Medidas", "Danos", "Arquivo"];
function Journey({ at, title, body, children }: { at: number; title: string; body: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 rounded-3xl bg-sand p-7" aria-label="Jornada do projeto">
      <div className="flex items-baseline justify-between gap-3">
        <span className="label">Jornada do projeto</span>
        <span className="text-[13px] font-medium text-foreground/75 tabular-nums">
          {at} de {STEPS.length} etapas
        </span>
      </div>
      <ol className="grid grid-cols-4 gap-3">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === at ? "step" : undefined} className="grid content-start gap-1.5">
            <span className={cx("h-1 rounded-full", i < at ? "bg-foreground" : i === at ? "bg-brand" : "bg-foreground/15")} />
            <span className="flex items-center gap-1.5">
              <span className={cx("grid size-5 shrink-0 place-items-center rounded-full border border-foreground/40 text-[11px] font-semibold tabular-nums", i < at && "border-foreground bg-foreground text-background", i === at && "border-brand bg-brand text-white")}>{i < at ? <Check className="size-2.5" strokeWidth={3} /> : i + 1}</span>
              <span className={cx("text-[13.5px] leading-tight", i === at ? "font-semibold" : "text-foreground/75")}>{s}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="h-display text-[32px]">{title}</h2>
          <p className="mt-2 text-[15.5px] text-foreground/80">{body}</p>
        </div>
        {children}
      </div>
    </section>
  );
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
    setBusy("Montando o arquivo");
    setMsg(null);
    try {
      const name = await saveCampoFile(p);
      if (name) setMsg({ ok: true, text: `Arquivo ${name} salvo. Quando tiver internet, abra-o no HubScan, em Projetos, Abrir arquivo de campo.` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const next = p.vistas.find((v) => vistaStep(v).stage !== "pronta");
  const nextStep = next && vistaStep(next);
  const pick = () => fileRef.current?.click();
  const step = !p.vistas.length
    ? { at: 0, title: "Adicione as fotos das fachadas", body: "Fotografe de frente, com a parede inteira na imagem. Pode escolher várias fotos de uma vez." }
    : nextStep?.stage === "medidas"
      ? { at: 1, title: `Marque as medidas de “${next!.name}”`, body: "Com uma medida conhecida, a foto vira uma vista em escala." }
      : nextStep
        ? { at: 2, title: `${nextStep.label} em “${next!.name}”`, body: "A IA sugere e você confirma cada dano." }
        : { at: 3, title: "Salve o arquivo do levantamento", body: "Leve o arquivo para a plataforma: as fotos, as vistas e os danos entram no projeto." };

  return (
    <>
      <PageHeader
        eyebrow={p.address || "Projeto"}
        title={p.name}
        actions={
          p.vistas.length > 0 &&
          next && (
            <Button variant="outline" disabled={!!busy} onClick={() => void exportFile()}>
              <Download /> Salvar arquivo
            </Button>
          )
        }
      />
      <div className="grid gap-5 px-8 pb-12 lg:px-10">
        <Journey {...step}>
          {!p.vistas.length ? (
            <Button size="lg" variant="brand" disabled={!!busy} onClick={pick}>
              <Camera /> Adicionar fotos
            </Button>
          ) : next ? (
            <Button size="lg" variant="brand" onClick={() => go({ screen: "vista", projectId: p.id, vistaId: next.id })}>
              Continuar <ArrowRight />
            </Button>
          ) : (
            <Button size="lg" variant="brand" disabled={!!busy} onClick={() => void exportFile()}>
              <Download /> Salvar arquivo
            </Button>
          )}
        </Journey>

        {busy && <p className="text-[14px] text-muted-foreground">{busy}…</p>}
        {msg && <Notice ok={msg.ok}>{msg.text}</Notice>}

        {p.vistas.length === 0 ? (
          <EmptyState icon={Camera} title="Nenhuma vista ainda">
            Cada foto vira uma vista do imóvel, em escala, para você apontar os danos.
          </EmptyState>
        ) : (
          <Section
            title="Vistas do imóvel"
            description="Fachadas em escala. Abra uma vista para apontar os danos."
            action={
              <Button size="sm" variant="outline" disabled={!!busy} onClick={pick}>
                <Camera /> Adicionar fotos
              </Button>
            }
          >
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {p.vistas.map((v) => {
                const st = vistaStep(v);
                const n = v.damages.filter((d) => d.status === "aceito").length;
                return (
                  <li key={v.id} className="group relative min-w-0">
                    <button type="button" aria-label={`Abrir ${v.name}`} onClick={() => go({ screen: "vista", projectId: p.id, vistaId: v.id })} className="block w-full overflow-hidden rounded-2xl border bg-card text-left transition-colors hover:border-foreground">
                      <span className="relative block aspect-[4/3] bg-canvas">
                        <Thumb v={v} />
                        <Badge className="absolute top-3 left-3">{v.rectified ? "Fachada em escala" : "Foto"}</Badge>
                      </span>
                      <span className="grid gap-1 p-4">
                        <span className="truncate text-[15px] font-semibold">{v.name}</span>
                        <span className="flex items-center gap-1 truncate text-[13.5px] text-muted-foreground">
                          {st.stage === "pronta" ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-brand" />}
                          {[st.label, v.rect && plural(n, "dano", "danos")].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </button>
                    <button type="button" onClick={() => void removeVista(v)} aria-label={`Tirar ${v.name}`} title="Tirar do projeto" className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-background text-foreground hover:text-destructive">
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Section>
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
    </>
  );
}
