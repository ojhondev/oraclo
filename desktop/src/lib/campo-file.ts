import { strToU8, zip, type Zippable } from "fflate";
import { FORMAT, FORMAT_VERSION, readPackage, type CampoManifest, type CampoVista } from "@/lib/campo/format";
import type { Project, Vista } from "./types";

/** Grava e abre o pacote .hubscan. O formato e a leitura são os mesmos do site (src/lib/campo/format.ts). */
export const APP_VERSION = "0.4.1";

const ext = (b: Blob) => (b.type === "image/png" ? "png" : b.type === "image/webp" ? "webp" : "jpg");

export async function packProject(p: Project): Promise<Blob> {
  const files: Zippable = {};
  const vistas: CampoVista[] = [];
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
  const manifest: CampoManifest = { format: FORMAT, version: FORMAT_VERSION, app: `HubScan Campo ${APP_VERSION}`, exportedAt: new Date().toISOString(), project: { ...meta, vistas } };
  files["manifest.json"] = strToU8(JSON.stringify(manifest, null, 2));
  const out = await new Promise<Uint8Array>((res, rej) => zip(files, (err, data) => (err ? rej(err) : res(data))));
  return new Blob([out as BlobPart], { type: "application/zip" });
}

export async function unpackProject(source: Blob): Promise<Project> {
  const { manifest, file } = await readPackage(source);
  const vistas: Vista[] = manifest.project.vistas.map(({ files, ...v }) => ({ ...v, photo: file(files.photo), rectified: files.rectified ? file(files.rectified) : null }));
  return { ...manifest.project, vistas };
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
export async function saveCampoFile(p: Project) {
  const name = `${slug(p.name)}.hubscan`;
  const w = window as unknown as { showSaveFilePicker?: (o: unknown) => Promise<FileSystemFileHandle> };
  if (w.showSaveFilePicker) {
    try {
      // a janela abre antes de montar o pacote: ela só é permitida logo após o clique, e um
      // projeto com muitas fotos demora mais que isso para empacotar
      const h = await w.showSaveFilePicker({ suggestedName: name, types: [{ description: "Projeto HubScan Campo", accept: { "application/zip": [".hubscan"] } }] });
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
