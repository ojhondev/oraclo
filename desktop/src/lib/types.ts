import type { CampoDamage, CampoDamageStatus, CampoRectification } from "@/lib/campo/format";

// O formato gravado no .archray é o mesmo que o site lê (src/lib/campo/format.ts).
export type DamageStatus = CampoDamageStatus;
export type Damage = CampoDamage;
export type Rectification = CampoRectification;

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
