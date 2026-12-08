import { lensFor, outputSize, photoExtent, solveRectification, type Extent, type Pt } from "@/lib/rectify";

/** Ordena 4 cliques soltos em sup. esq., sup. dir., inf. dir., inf. esq. (y para baixo). */
export function orderCorners(pts: Pt[]): Pt[] {
  if (pts.length !== 4) return pts;
  const cx = pts.reduce((s, p) => s + p[0], 0) / 4;
  const cy = pts.reduce((s, p) => s + p[1], 0) / 4;
  const byAngle = [...pts].sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  // começa no canto com menor x+y (sup. esq.) e segue no sentido horário da tela
  let start = 0;
  byAngle.forEach((p, i) => {
    if (p[0] + p[1] < byAngle[start]![0] + byAngle[start]![1]) start = i;
  });
  return [0, 1, 2, 3].map((k) => byAngle[(start + k) % 4]!);
}

/** Resolve a retificação do retângulo marcado e calcula a imagem de saída. */
export function planRectification(corners: Pt[], widthM: number, heightM: number, photoW: number, photoH: number, crop: boolean, maxSide = 6000) {
  const ordered = orderCorners(corners);
  const plane: Pt[] = [[0, 0], [widthM, 0], [widthM, heightM], [0, heightM]];
  const sol = solveRectification({ controls: ordered.map((img, i) => ({ img, plane: plane[i]! })), lens: lensFor(photoW, photoH) });
  const ref: Extent = [0, 0, widthM, heightM];
  const extent = crop ? ref : photoExtent(sol, photoW, photoH, ref);
  const size = outputSize(sol, ordered, extent, maxSide);
  return { ordered, sol, extent, size };
}
