import { strFromU8, unzip, type Unzipped } from "fflate";

/**
 * Pacote .hubscan do HubScan Campo (app Windows; o antigo .archray tem o mesmo conteúdo e continua abrindo): zip com manifest.json, fotos/ e vistas/.
 * Quem grava é o app (desktop/src/lib/campo-file.ts); quem lê é o app e o site (/bens/importar).
 */
export const FORMAT = "archray-campo";
export const FORMAT_VERSION = 1;

type Pt = [number, number];

/** O técnico confirma ou descarta no campo; o que ficou "sugerido" é revisado depois. */
export type CampoDamageStatus = "sugerido" | "aceito" | "recusado";
export type CampoDamage = {
  id: string;
  /** sigla da biblioteca padrão (src/lib/damage-defaults.ts) */
  code: string;
  kind: "area" | "linha" | "ponto";
  /** pixels da vista retificada */
  points: Pt[];
  confidence: number;
  detector: string;
  reason?: string;
  status: CampoDamageStatus;
  /** ausente nos pacotes antigos = detecção automática */
  source?: "ia_deteccao" | "ia_contorno";
};

/** Retificação por um retângulo de medidas conhecidas (4 cantos na foto). */
export type CampoRectification = {
  /** cantos na foto original (px): sup. esq., sup. dir., inf. dir., inf. esq. */
  corners: Pt[];
  widthM: number;
  heightM: number;
  crop: boolean;
  extent: [number, number, number, number];
  mmPerPixel: number;
  size: [number, number];
  precisionMm: number;
};

export type CampoVista = {
  id: string;
  name: string;
  createdAt: number;
  photoName: string;
  photoSize: [number, number];
  rect: CampoRectification | null;
  damages: CampoDamage[];
  detectedAt: number | null;
  engines: string[];
  files: { photo: string; rectified: string | null };
};

export type CampoManifest = {
  format: typeof FORMAT;
  version: number;
  app: string;
  exportedAt: string;
  project: { id: string; name: string; address: string; createdAt: number; updatedAt: number; vistas: CampoVista[] };
};

export const mimeOf = (path: string) => (path.endsWith(".png") ? "image/png" : path.endsWith(".webp") ? "image/webp" : "image/jpeg");

/** Abre o pacote no navegador. `file(caminho)` devolve a imagem guardada nele. */
export async function readPackage(source: Blob): Promise<{ manifest: CampoManifest; file: (path: string) => Blob }> {
  const buf = new Uint8Array(await source.arrayBuffer());
  let entries: Unzipped;
  try {
    entries = await new Promise<Unzipped>((res, rej) => unzip(buf, (err, data) => (err ? rej(err) : res(data))));
  } catch {
    throw new Error("Este arquivo não é um arquivo do HubScan Campo ou está danificado.");
  }
  const raw = entries["manifest.json"];
  if (!raw) throw new Error("Este arquivo não é um arquivo do HubScan Campo (falta o manifest.json).");
  let manifest: CampoManifest;
  try {
    manifest = JSON.parse(strFromU8(raw)) as CampoManifest;
  } catch {
    throw new Error("Arquivo de campo danificado (manifest ilegível).");
  }
  if (manifest?.format !== FORMAT || !Array.isArray(manifest.project?.vistas)) throw new Error("Este arquivo não é um arquivo do HubScan Campo.");
  if (manifest.version > FORMAT_VERSION) throw new Error("Este pacote foi feito numa versão mais nova do HubScan Campo.");
  const file = (path: string) => {
    const data = entries[path];
    if (!data) throw new Error(`Pacote incompleto: falta ${path}.`);
    return new Blob([data as BlobPart], { type: mimeOf(path) });
  };
  // confere tudo antes de começar a enviar: melhor recusar inteiro do que importar pela metade
  for (const v of manifest.project.vistas) {
    for (const p of [v.files?.photo, v.files?.rectified]) if (p && !entries[p]) throw new Error(`Pacote incompleto: falta ${p}.`);
  }
  return { manifest, file };
}

/** Quantos danos há em cada situação (resumo antes de importar). */
export function countDamages(vistas: Pick<CampoVista, "damages">[]) {
  const n = { aceito: 0, sugerido: 0, recusado: 0 };
  for (const v of vistas) for (const d of v.damages) n[d.status]++;
  return n;
}
