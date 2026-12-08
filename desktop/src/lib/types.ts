import type { Extent, Pt } from "@/lib/rectify";
import type { DetectCode } from "@/lib/detect/detect";

/** Situação de um dano sugerido pela IA: o técnico confirma ou descarta no campo. */
export type DamageStatus = "sugerido" | "aceito" | "recusado";

export type Damage = {
  id: string;
  code: DetectCode;
  kind: "area" | "linha" | "ponto";
  /** pixels da vista retificada */
  points: [number, number][];
  confidence: number;
  detector: string;
  reason?: string;
  status: DamageStatus;
};

/** Retificação por um retângulo de medidas conhecidas (4 cantos na foto). */
export type Rectification = {
  /** cantos na foto original (px), ordem: sup. esq., sup. dir., inf. dir., inf. esq. */
  corners: Pt[];
  widthM: number;
  heightM: number;
  /** recorta no retângulo marcado (senão, o plano inteiro visível na foto) */
  crop: boolean;
  extent: Extent;
  mmPerPixel: number;
  size: [number, number];
  precisionMm: number;
};

export type Vista = {
  id: string;
  name: string;
  createdAt: number;
  photo: Blob;
  photoName: string;
  photoSize: [number, number];
  rect: Rectification | null;
  rectified: Blob | null;
  damages: Damage[];
  detectedAt: number | null;
  engines: string[];
};

export type Project = {
  id: string;
  name: string;
  address: string;
  createdAt: number;
  updatedAt: number;
  vistas: Vista[];
};

export const uid = () => crypto.randomUUID();
