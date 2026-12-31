"use client";

import { useEffect, useState, type ComponentProps } from "react";
import type { Sheet } from "@/lib/cad/sheets";
import { BLOCK_PRESETS } from "@/lib/cad/blocks";
import { newDoc } from "@/lib/cad/doc";
import { newSheet } from "@/lib/cad/sheets";
import type { CadDoc, Entity } from "@/lib/cad/types";
import { CadEditor } from "@/components/cad/cad-editor";
import { SheetsView } from "@/components/cad/sheets-view";
import { DEMO_EVENT, DemoTour, MISSIONS } from "@/components/demo-tour";
import { Tour } from "@/components/tour";
import { IMG } from "@/lib/hub/demo";
import { ImportView } from "../(app)/bens/importar/view";
import type { Pack } from "../(app)/bens/importar/import-form";
import { GuidedCamera } from "../(app)/bens/[id]/capturas/[cid]/camera";
import { VideoCamera } from "../(app)/bens/[id]/capturas/[cid]/video-camera";
import { ModelViewer } from "../(app)/bens/[id]/modelos/[oid]/viewer";
import { ReportView } from "@/components/report/report-view";
import type { ReportData } from "@/lib/report";

/* Telas da prévia que precisam do navegador para montar os dados fictícios. */

const semNada = async () => {};

export function ImportarComArquivo({ sites }: { sites: { id: string; name: string }[] }) {
  const vista = (id: string, name: string, rect: boolean, status: ("aceito" | "sugerido")[]) => ({
    id, name, createdAt: 0, photoName: `${id}.jpg`, photoSize: [1350, 1950], rect: rect ? {} : null, detectedAt: null, engines: [], files: { photo: `${id}.jpg`, rectified: null },
    damages: status.map((s, i) => ({ id: `${id}-${i}`, code: "FI", kind: "linha", points: [], confidence: 0.8, detector: "exemplo", status: s })),
  });
  const pack = {
    fileName: "igreja-de-exemplo.hubscan",
    file: () => new Blob(),
    manifest: { project: { id: "exemplo", name: "Igreja de exemplo", address: "", createdAt: 0, updatedAt: 0, vistas: [vista("a", "Fachada principal", true, ["aceito", "aceito", "aceito", "sugerido", "sugerido"]), vista("b", "Torres", true, ["aceito"]), vista("c", "Lateral", false, [])] } },
  } as unknown as Pack;
  return <ImportView sites={sites} initial={pack} />;
}

/** Nuvem de pontos fictícia: a foto de exemplo num plano com um pouco de relevo (x y z r g b, em metros). */
async function nuvem(url: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const w = 270, h = Math.round((270 * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data;
  const m = 13.5 / w;
  const rows: string[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const l = (px[i]! + px[i + 1]! + px[i + 2]!) / 765;
      rows.push(`${(x * m).toFixed(3)} ${(-l * 0.25).toFixed(3)} ${((h - y) * m).toFixed(3)} ${px[i]} ${px[i + 1]} ${px[i + 2]}`);
    }
  return new Blob([rows.join("\n")]);
}

export function ModeloExemplo({ semEscala, pesado, ...p }: Omit<ComponentProps<typeof ModelViewer>, "output"> & { semEscala: boolean; pesado: boolean }) {
  const [file, setFile] = useState<{ url: string; bytes: number } | null>(null);
  useEffect(() => {
    let url = "";
    void nuvem(IMG.matriz).then((b) => {
      url = URL.createObjectURL(b);
      setFile({ url, bytes: b.size });
    });
    return () => URL.revokeObjectURL(url);
  }, []);
  if (!file) return null;
  return <ModelViewer {...p} output={{ id: p.layers[0]!.id, name: "Fachada principal", format: "xyz", url: file.url, bytes: pesado ? 210_000_000 : file.bytes, meta: { viewable: true, upAxis: "z", source: semEscala ? "motor" : undefined } }} />;
}

export function CameraExemplo({ tipo }: { tipo: "video" | "foto" }) {
  const [open, setOpen] = useState(true);
  if (!open) return <p className="p-10 text-[16px]">Câmera fechada. Recarregue para abrir de novo.</p>;
  const props = { total: 128, pending: 14, onClose: () => setOpen(false) };
  return tipo === "video" ? <VideoCamera {...props} onFrame={semNada} /> : <GuidedCamera {...props} recent={[]} onShot={semNada} />;
}

/** Desenho fictício com contorno, janelas e uma cota, sobre a foto de exemplo. */
function desenhoExemplo(): CadDoc {
  const doc = newDoc({ url: IMG.matriz, w: 13.5, h: 19.5 });
  const camada = (n: string) => doc.layers.find((l) => l.name === n)!.id;
  const janela = BLOCK_PRESETS[2]!;
  const tipo = { id: "tipo-a", name: "Janela abatida", params: { ...janela.params, w: 1, h: 2.05 } };
  const entities: Entity[] = [
    { id: "contorno", layer: camada("Contorno"), t: "poly", closed: true, pts: [[0.85, 0.75], [12.3, 0.75], [12.3, 9], [0.85, 9]] },
    ...[4.3, 8.5].map((x, i): Entity => ({ id: `j${i}`, layer: camada("Esquadrias"), t: "block", type: tipo.id, p: [x, 5.55], params: tipo.params })),
    { id: "cota", layer: camada("Cotas"), t: "dim", a: [0.85, 0.75], b: [12.3, 0.75], off: -0.5 } as Entity,
  ];
  return { ...doc, blockTypes: [tipo], entities: [...doc.entities, ...entities] };
}

export function DesenhoExemplo({ id }: { id: string }) {
  const [doc] = useState(desenhoExemplo);
  return <CadEditor drawing={{ id, name: "Fachada principal", rev: 1, doc }} back={{ href: "/previa/projeto", label: "Igreja de exemplo" }} />;
}

export function PranchasExemplo({ vazio }: { vazio: boolean }) {
  const [doc] = useState(desenhoExemplo);
  const [sheets, setSheets] = useState<Sheet[]>(() => {
    if (vazio) return [];
    const stamp = { projeto: "Igreja de exemplo", local: "Cidade Exemplo, MG", autor: "Marina Prado" };
    return [1, 2].map((n) => {
      const s = newSheet(doc, `p${n}`, n);
      return { ...s, photo: n === 1, stamp: { ...s.stamp, ...stamp } };
    });
  });
  return <SheetsView doc={{ ...doc, sheets }} name="Fachada principal" onChange={setSheets} onClose={() => history.back()} newId={() => crypto.randomUUID()} />;
}

export function TourExemplo() {
  return <Tour autoStart />;
}

/** Demonstração guiada numa missão qualquer. Devolve o progresso real guardado no aparelho ao sair. */
export function DemonstracaoExemplo({ missao }: { missao: number }) {
  useEffect(() => {
    const KEY = "archray:demo-tour";
    const old = localStorage.getItem(KEY);
    const step = Math.max(0, Math.min(MISSIONS.length, missao));
    const fim = step >= MISSIONS.length;
    localStorage.setItem(KEY, JSON.stringify({ active: true, step, xp: MISSIONS.slice(0, step).reduce((s, m) => s + m.xp, 0), startedAt: Date.now() - 12 * 60000, ...(fim && { finishedAt: Date.now() }) }));
    window.dispatchEvent(new Event(DEMO_EVENT));
    return () => {
      if (old) localStorage.setItem(KEY, old);
      else localStorage.removeItem(KEY);
      window.dispatchEvent(new Event(DEMO_EVENT));
    };
  }, [missao]);
  return <DemoTour />;
}

/** Laudo interativo com a nuvem fictícia montada no navegador. */
export function RelatorioExemplo({ data }: { data: ReportData }) {
  const [report, setReport] = useState<ReportData | null>(null);
  useEffect(() => {
    let url = "";
    void nuvem(IMG.matriz).then((b) => {
      url = URL.createObjectURL(b);
      setReport({ ...data, models: data.models.map((m) => ({ ...m, url })) });
    });
    return () => URL.revokeObjectURL(url);
  }, [data]);
  return report && <ReportView data={report} pdfHref="#" />;
}
