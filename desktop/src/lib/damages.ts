import { DEFAULT_DAMAGE_TYPES } from "@/lib/damage-defaults";
import { measure as measureM } from "@/lib/geometry";

/** Mesma legenda do site (siglas, nomes e cores). */
const byCode = new Map(DEFAULT_DAMAGE_TYPES.map((t) => [t.code, t]));
export const damageType = (code: string) => byCode.get(code) ?? { code, name: code, color: "#ff4400", geometry: "area" as const };

/** Tipos que o contorno assistido desenha (manchas e lacunas têm área; fissura é linha). */
export const AREA_TYPES = DEFAULT_DAMAGE_TYPES.filter((t) => t.geometry === "area");

/** Medida principal do dano para a lista. */
export function measure(kind: "area" | "linha" | "ponto", pts: [number, number][], mmPerPixel: number) {
  const m = measureM(kind, pts, mmPerPixel);
  if (kind === "area") return { value: m.areaM2 ?? 0, unit: "m²" as const };
  if (kind === "linha") return { value: m.lengthM ?? 0, unit: "m" as const };
  return { value: 1, unit: "un" as const };
}

export const fmt = (n: number, d = 2) => n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
