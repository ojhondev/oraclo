import { strFromU8, strToU8, unzip, zip, type Unzipped, type Zippable } from "fflate";
import type { Project, Vista } from "./types";

/**
 * Pacote .archray: um zip com manifest.json + fotos originais + vistas retificadas.
 * É o que sai do campo e entra no site (sincronização na etapa 3). Formato versionado.
 */
export const FORMAT = "archray-campo";
export const FORMAT_VERSION = 1;
export const APP_VERSION = "0.1.0";

type VistaManifest = Omit<Vista, "photo" | "rectified"> & { files: { photo: string; rectified: string | null } };
export type Manifest = {
  format: typeof FORMAT;
  version: number;
  app: string;
  exportedAt: string;
  project: Omit<Project, "vistas"> & { vistas: VistaManifest[] };
};

const ext = (b: Blob) => (b.type === "image/png" ? "png" : b.type === "image/webp" ? "webp" : "jpg");
const mimeOf = (path: string) => (path.endsWith(".png") ? "image/png" : path.endsWith(".webp") ? "image/webp" : "image/jpeg");

export async function packProject(p: Project): Promise<Blob> {
  const files: Zippable = {};
  const vistas: VistaManifest[] = [];
  for (const v of p.vistas) {
    const photo = `fotos/${v.id}.${ext(v.photo)}`;
    // fotos já são comprimidas: guardar sem recompactar (level 0) é muito mais rápido
    files[photo] = [new Uint8Array(await v.photo.arrayBuffer()), { level: 0 }];
    let rectified: string | null = null;
    if (v.rectified) {
      rectified = `vistas/${v.id}.${ext(v.rectified)}`;
      files[rectified] = [new Uint8Array(await v.rectified.arrayBuffer()), { level: 0 }];
    }
    const { photo: _p, rectified: _r, ...rest } = v;
    void _p;
    void _r;
    vistas.push({ ...rest, files: { photo, rectified } });
  }
  const { vistas: _v, ...meta } = p;
  void _v;
  const manifest: Manifest = { format: FORMAT, version: FORMAT_VERSION, app: `ArchRay Campo ${APP_VERSION}`, exportedAt: new Date().toISOString(), project: { ...meta, vistas } };
  files["manifest.json"] = strToU8(JSON.stringify(manifest, null, 2));
  const out = await new Promise<Uint8Array>((res, rej) => zip(files, (err, data) => (err ? rej(err) : res(data))));
  return new Blob([out as BlobPart], { type: "application/zip" });
}

export async function unpackProject(file: Blob): Promise<Project> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const entries = await new Promise<Unzipped>((res, rej) => unzip(buf, (err, data) => (err ? rej(err) : res(data))));
  const raw = entries["manifest.json"];
  if (!raw) throw new Error("Este arquivo não é um pacote ArchRay (falta o manifest.json).");
  const m = JSON.parse(strFromU8(raw)) as Manifest;
  if (m.format !== FORMAT) throw new Error("Este arquivo não é um pacote ArchRay Campo.");
  if (m.version > FORMAT_VERSION) throw new Error("Pacote feito numa versão mais nova do ArchRay Campo. Atualize o programa.");
  const blob = (path: string) => {
    const data = entries[path];
    if (!data) throw new Error(`Pacote incompleto: falta ${path}.`);
    return new Blob([data as BlobPart], { type: mimeOf(path) });
  };
  const vistas: Vista[] = m.project.vistas.map(({ files, ...v }) => ({ ...v, photo: blob(files.photo), rectified: files.rectified ? blob(files.rectified) : null }));
  return { ...m.project, vistas };
}

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "projeto";

/**
 * Salva o pacote. No WebView2 (Tauri) e no Chrome/Edge abre a janela "Salvar como" do Windows;
 * em navegadores sem essa API, baixa o arquivo.
 */
export async function saveArchray(p: Project) {
  const name = `${slug(p.name)}.archray`;
  const w = window as unknown as { showSaveFilePicker?: (o: unknown) => Promise<FileSystemFileHandle> };
  if (w.showSaveFilePicker) {
    try {
      // a janela abre antes de montar o pacote: ela só é permitida logo após o clique, e um
      // projeto com muitas fotos demora mais que isso para empacotar
      const h = await w.showSaveFilePicker({ suggestedName: name, types: [{ description: "Projeto ArchRay", accept: { "application/zip": [".archray"] } }] });
      const data = await packProject(p);
      const ws = await h.createWritable();
      await ws.write(data);
      await ws.close();
      return h.name;
    } catch (e) {
      if ((e as Error).name === "AbortError") return null;
      throw e;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(await packProject(p));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return name;
}
