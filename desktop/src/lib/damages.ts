import type { DetectCode } from "@/lib/detect/detect";

/** Nomes e cores da legenda padrão (as mesmas de src/lib/damage-library.ts, que é só do servidor). */
export const DAMAGE: Record<DetectCode, { name: string; color: string }> = {
  FIS: { name: "Fissura", color: "#b42318" },
  UMA: { name: "Umidade ascendente", color: "#1d5fa8" },
  UMD: { name: "Umidade descendente / infiltração", color: "#3b82c4" },
  EFL: { name: "Eflorescência", color: "#8fb8de" },
  PRB: { name: "Perda de reboco", color: "#e0a050" },
  DPT: { name: "Descolamento / perda de pintura", color: "#d9b26f" },
  SUJ: { name: "Sujidade / crosta negra", color: "#55524c" },
  BIO: { name: "Biodeterioração (fungos, liquens, musgos)", color: "#2f6b4f" },
  VEG: { name: "Vegetação parasita", color: "#4d8a3a" },
};

/** Área (m²) de um polígono em pixels da vista, ou comprimento (m) de uma linha. */
export function measure(kind: "area" | "linha" | "ponto", pts: [number, number][], mmPerPixel: number) {
  const m = mmPerPixel / 1000;
  if (kind === "area" && pts.length >= 3) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i]!;
      const [x2, y2] = pts[(i + 1) % pts.length]!;
      a += x1 * y2 - x2 * y1;
    }
    return { value: (Math.abs(a) / 2) * m * m, unit: "m²" as const };
  }
  if (kind === "linha" && pts.length >= 2) {
    let l = 0;
    for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
    return { value: l * m, unit: "m" as const };
  }
  return { value: 1, unit: "un" as const };
}

export const fmt = (n: number, d = 2) => n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
