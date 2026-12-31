"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, FolderOpen, Images, Loader2, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { countDamages, readPackage, type CampoManifest, type CampoVista } from "@/lib/campo/format";
import { upload } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { findImported, finishImport, importVista, startImport } from "./actions";

const NEW = "novo";
export type Pack = { manifest: CampoManifest; file: (path: string) => Blob; fileName: string };

/** Desenha a imagem de novo em JPEG: aplica a rotação da câmera e aceita WebP. */
async function toJpeg(blob: Blob) {
  const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  c.getContext("2d")!.drawImage(bmp, 0, 0);
  bmp.close();
  const out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
  if (!out) throw new Error("Não foi possível ler uma das fotos.");
  return { blob: out, width: c.width, height: c.height };
}

function Icone({ icon: I, tint }: { icon: typeof Images; tint: string }) {
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-md", tint)}>
      <I className="size-[18px]" />
    </span>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function ImportForm({ sites, initial }: { sites: { id: string; name: string }[]; /** Arquivo já lido (prévia). */ initial?: Pack }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pack, setPack] = useState<Pack | null>(initial ?? null);
  const [target, setTarget] = useState(NEW);
  const [again, setAgain] = useState(false);
  const [over, setOver] = useState(false);
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(f: File) {
    setError(null);
    setPack(null);
    setStage("Lendo o arquivo…");
    try {
      const p = await readPackage(f);
      if (!p.manifest.project.vistas.length) throw new Error("Este arquivo não tem nenhuma vista.");
      const existing = await findImported(p.manifest.project.id);
      setAgain(!!existing);
      setTarget(existing ?? NEW);
      setPack({ ...p, fileName: f.name });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStage(null);
    }
  }

  async function sendVista(siteId: string, orgId: string, v: CampoVista, label: string) {
    if (!pack) return 0;
    const dir = `orgs/${orgId}/sites/${siteId}/vistas/campo-${v.id}`;
    const send = (name: string, blob: Blob, what: string) =>
      upload(`${dir}-${name}`, blob, {
        access: "public",
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({ siteId }),
        contentType: blob.type,
        multipart: blob.size > 20 * 1024 * 1024,
        onUploadProgress: (p) => setStage(`${label}: enviando ${what}… ${Math.round(p.percentage)}%`),
      });
    setStage(`${label}: preparando…`);
    const photo = pack.file(v.files.photo);
    let image: { url: string; pathname: string; width: number; height: number };
    let sourceUrl: string | null = null;
    const done = v.rect && v.files.rectified ? { rect: v.rect, file: v.files.rectified } : null;
    if (done) {
      const original = photo.type === "image/webp" ? (await toJpeg(photo)).blob : photo;
      sourceUrl = (await send(`original.${original.type === "image/png" ? "png" : "jpg"}`, original, "a foto original")).url;
      image = { ...(await send("retificada.jpg", pack.file(done.file), "a vista em escala")), width: done.rect.size[0], height: done.rect.size[1] };
    } else {
      // foto sem medidas: entra como imagem sem escala, para calibrar no editor
      const j = await toJpeg(photo);
      image = { ...(await send("foto.jpg", j.blob, "a foto")), width: j.width, height: j.height };
    }
    const r = done?.rect;
    setStage(`${label}: salvando…`);
    const res = await importVista(siteId, {
      id: v.id,
      name: v.name,
      capturedAt: v.createdAt,
      ...image,
      mmPerPixel: r?.mmPerPixel ?? null,
      sourceUrl,
      rectification: r ? { corners: r.corners, widthM: r.widthM, heightM: r.heightM, srcW: v.photoSize[0], srcH: v.photoSize[1], extent: r.extent, precisionMm: r.precisionMm } : null,
      damages: done ? v.damages.map((d) => ({ code: d.code, points: d.points, confidence: d.confidence, detector: d.detector, reason: d.reason, status: d.status, source: d.source ?? "ia_deteccao" })) : [],
    });
    if ("error" in res) throw new Error(`${v.name}: ${res.error}`);
    return res.skipped;
  }

  async function run() {
    if (!pack) return;
    setError(null);
    setStage("Preparando o projeto…");
    const { project } = pack.manifest;
    let sent = 0;
    let total = project.vistas.length;
    try {
      const s = await startImport({ projectId: project.id, name: project.name, address: project.address ?? "", siteId: target === NEW ? null : target, vistaIds: project.vistas.map((v) => v.id) });
      if ("error" in s) throw new Error(s.error);
      // se cair no meio, a próxima tentativa continua neste mesmo projeto
      setTarget(s.siteId);
      setAgain(true);
      const todo = project.vistas.filter((v) => !s.done.includes(v.id));
      total = todo.length;
      let skipped = 0;
      for (const v of todo) {
        skipped += await sendVista(s.siteId, s.orgId, v, `Vista ${sent + 1} de ${total}`);
        sent++;
      }
      await finishImport(s.siteId);
      if (skipped) console.warn(`[importar] ${skipped} dano(s) sem tipo equivalente na biblioteca`);
      router.push(`/bens/${s.siteId}?aba=vistas`);
    } catch (e) {
      setStage(null);
      setError(`${(e as Error).message}${sent ? ` ${sent} de ${total} vistas já entraram: ao tentar de novo, elas não se repetem.` : ""}`);
    }
  }

  const vistas = pack?.manifest.project.vistas ?? [];
  const n = countDamages(vistas);
  const noScale = vistas.filter((v) => !v.rect).length;
  // o destino de uma nova tentativa pode ser um projeto recém-criado, fora da lista da página
  const options = pack && target !== NEW && !sites.some((s) => s.id === target) ? [{ id: target, name: pack.manifest.project.name }, ...sites] : sites;

  return (
    <div className="grid gap-6">
      <input
        ref={input}
        type="file"
        accept=".hubscan,.archray"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void open(f);
        }}
      />
      {!pack && (
        <button
          type="button"
          disabled={!!stage}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const f = e.dataTransfer.files[0];
            if (f) void open(f);
          }}
          className={cn("grid place-items-center gap-2 rounded-3xl border-2 border-dashed border-input px-6 py-24 text-center transition-colors hover:border-primary-line", over && "border-brand bg-brand-soft")}
        >
          {stage ? <Loader2 className="size-8 animate-spin" /> : <span className="mb-2 grid size-10 place-items-center rounded-xl border bg-background text-brand"><FolderOpen className="size-7" /></span>}
          <span className="h-display text-[24px]">{stage ?? "Escolha o arquivo de campo (.hubscan)"}</span>
          <span className="max-w-xl text-[14px] leading-relaxed text-muted-foreground">Ou arraste para cá. É o arquivo que o programa de campo salva. Os antigos, .archray, também abrem.</span>
        </button>
      )}

      {pack && (
        <section className="grid gap-6 rounded-3xl border bg-card p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="grid content-start gap-5">
            <div>
            <p className="label">{pack.fileName}</p>
            <h2 className="h-display mt-2 text-[24px]">{pack.manifest.project.name}</h2>
            </div>
            <ul className="grid gap-2 text-[14px]">
              {[
                { icon: Images, tint: "border bg-background text-brand", text: plural(vistas.length, "vista", "vistas") },
                { icon: MapPin, tint: "border bg-background text-brand", text: plural(n.aceito, "dano confirmado", "danos confirmados") },
                ...(n.sugerido ? [{ icon: Sparkles, tint: "border bg-background text-brand", text: plural(n.sugerido, "sugestão para revisar", "sugestões para revisar") }] : []),
              ].map((x) => (
                <li key={x.text} className="flex items-center gap-3">
                  <Icone icon={x.icon} tint={x.tint} /> {x.text}
                </li>
              ))}
            </ul>
            {noScale > 0 && (
              <p className="flex gap-2.5 rounded-xl border border-peach bg-peach/25 px-4 py-3 text-[14px]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>{noScale === 1 ? "1 foto está sem medidas e entra" : `${noScale} fotos estão sem medidas e entram`} como imagem sem escala. Dá para calibrar depois, no editor.</span>
              </p>
            )}
          </div>
          <div className="grid content-start gap-5">
          <label className="grid gap-2 text-[14px]">
            <span className="text-[15px] font-semibold">Para qual projeto?</span>
            <select value={target} disabled={!!stage} onChange={(e) => setTarget(e.target.value)} className="h-11 lg:h-9 w-full rounded-xl border border-input bg-background px-3 text-[14px]">
              <option value={NEW}>Projeto novo: {pack.manifest.project.name}</option>
              {options.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {again && !stage && target !== NEW && <span className="text-[14px] text-muted-foreground">Este levantamento já está na plataforma: só entram as vistas que faltam, e as que já estão lá não mudam.</span>}
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" variant="brand" disabled={!!stage} onClick={() => void run()}>
              {stage && <Loader2 className="size-4 animate-spin" />}
              {stage ?? "Importar"}
            </Button>
            {!stage && (
              <Button size="lg" variant="ghost" onClick={() => setPack(null)}>
                Escolher outro arquivo
              </Button>
            )}
            {stage && <span className="text-[14px] text-muted-foreground">Não feche esta página.</span>}
          </div>
          </div>
        </section>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-[14px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
