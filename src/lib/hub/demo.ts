/**
 * Projeto de EXEMPLO mostrado nas telas do site: fotos públicas de igrejas brasileiras (Pexels), danos
 * apontados por nós sobre o que se vê na foto e escala fictícia. Os números são ilustrativos e a página
 * diz isso. Nunca dar nome, cidade ou "caso real" a este projeto. O caso real documentado fica em /historias.
 */
export const IMG = {
  matriz: "/hub/matriz.webp",
  matrizFoto: "/hub/matriz-foto.webp",
  se: "/hub/se.webp",
  bonfim: "/hub/bonfim.webp",
  bonfimPlana: "/hub/bonfim-plana.webp",
  capela: "/hub/capela.webp",
  rosario: "/hub/rosario.webp",
  ouroPreto: "/hub/ouro-preto.webp",
  pelourinho: "/hub/pelourinho.webp",
  campanario: "/hub/campanario.webp",
  casario: "/hub/casario.webp",
  torres: "/hub/torres.webp",
  // Pexels (licença gratuita, uso comercial). As pessoas são modelos: nunca dar nome, cargo ou fala a elas.
  arquiteta: "/hub/arquiteta.webp",
  celular: "/hub/arquiteto-celular.webp",
  notebook: "/hub/notebook.webp",
  engenheira: "/hub/engenheira.webp",
  medindo: "/hub/medindo.webp",
  prancheta: "/hub/prancheta.webp",
  equipe: "/hub/equipe.webp",
  consultora: "/hub/consultora.webp",
  engenheiro: "/hub/engenheiro.webp",
  predio: "/hub/predio.webp",
  tijolo: "/hub/fachada-tijolo.webp",
  obra: "/hub/obra.webp",
  planta: "/hub/planta.webp",
  escritorio: "/hub/escritorio.webp",
  // foto própria (Jhonatan Ribeiro), só na página Sobre
  campo: "/hub/campo.webp",
};

export type Pt = [number, number];
export type Damage = { code: string; name: string; color: string; geometry: "area" | "ponto"; points: Pt[]; areaM2: number | null; costCents: number; gut: number; conf: number };

type Raw = { code: keyof typeof KIND; name?: string; gut: number; conf: number; points: Pt[] };

/** Cor da biblioteca de danos da plataforma, clareada para aparecer sobre a foto; preços sugeridos de partida. */
const KIND = {
  BIO: { name: "Biodeterioração", color: "#1f9d6b", cents: 4200 },
  SUJ: { name: "Crosta negra", color: "#7c5cf0", cents: 5500 },
  VEG: { name: "Vegetação", color: "#6fbf2a", cents: 18000 },
  PRB: { name: "Perda de reboco", color: "#ff7a1a", cents: 14500 },
  DPT: { name: "Perda de pintura", color: "#f2b81d", cents: 6500 },
  EFL: { name: "Eflorescência", color: "#38b6d8", cents: 4800 },
  UMD: { name: "Infiltração", color: "#2f8ff0", cents: 9000 },
};

/** Área pela fórmula do polígono, com 10 mm por pixel (escala fictícia do exemplo). */
const shoelace = (p: Pt[]) => Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * y, 0)) / 2;

/** Curva suave que passa pelos pontos: o contorno fica com cara de mancha, não de polígono. */
export function blob(p: Pt[]) {
  const n = p.length;
  let d = `M${p[0]}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p[(i - 1 + n) % n]!, p[i]!, p[(i + 1) % n]!, p[(i + 2) % n]!];
    d += `C${[b[0] + (c[0] - a[0]) / 7, b[1] + (c[1] - a[1]) / 7]} ${[c[0] - (e[0] - b[0]) / 7, c[1] - (e[1] - b[1]) / 7]} ${c}`;
  }
  return `${d}Z`;
}

const make = (l: Raw[], ox: number, oy: number): Damage[] =>
  l.map(({ code, name, gut, conf, points }) => {
    const k = KIND[code];
    const pts = points.map(([x, y]): Pt => [x - ox, y - oy]);
    const ponto = pts.length === 1;
    const area = ponto ? null : Math.round(shoelace(pts) * 0.0001 * 100) / 100;
    return { code, name: name ?? k.name, color: k.color, geometry: ponto ? "ponto" : "area", points: pts, areaM2: area, costCents: Math.round(k.cents * (area ?? 1)), gut, conf };
  });

/** Fachada principal (matriz.webp, 1350 × 1950). */
export const MATRIZ = make(
  [
    { code: "BIO", gut: 48, conf: 94, points: [[1104, 472], [1100, 436], [1124, 398], [1168, 374], [1226, 368], [1236, 410], [1222, 452], [1164, 460]] },
    { code: "BIO", gut: 48, conf: 91, points: [[1276, 372], [1330, 374], [1384, 398], [1416, 440], [1420, 480], [1356, 458], [1284, 448]] },
    { code: "BIO", gut: 48, conf: 92, points: [[1906, 478], [1912, 440], [1952, 404], [2006, 392], [2062, 392], [2056, 462], [1984, 464]] },
    { code: "SUJ", gut: 36, conf: 88, points: [[1912, 622], [1950, 584], [2010, 570], [2066, 574], [2068, 690], [2062, 776], [2020, 786], [2022, 700], [2004, 632], [1964, 618], [1934, 652], [1930, 760], [1908, 772]] },
    { code: "SUJ", gut: 36, conf: 86, points: [[1098, 922], [1150, 902], [1216, 902], [1226, 964], [1186, 996], [1116, 992], [1094, 962]] },
    { code: "SUJ", gut: 27, conf: 83, points: [[1392, 884], [1448, 866], [1506, 884], [1512, 954], [1448, 974], [1398, 960]] },
    { code: "UMD", gut: 64, conf: 81, points: [[2076, 1016], [2128, 1006], [2180, 1012], [2176, 1064], [2120, 1086], [2078, 1070]] },
    { code: "DPT", gut: 18, conf: 78, points: [[1102, 1286], [1150, 1262], [1194, 1290], [1198, 1420], [1186, 1494], [1128, 1500], [1100, 1430]] },
    { code: "PRB", gut: 75, conf: 90, points: [[1410, 1800], [1428, 1836], [1462, 1850], [1500, 1846], [1530, 1816], [1532, 1870], [1410, 1870]] },
    { code: "VEG", gut: 80, conf: 96, points: [[1046, 990]] },
    { code: "VEG", gut: 64, conf: 93, points: [[1556, 804]] },
    { code: "VEG", gut: 80, conf: 95, points: [[2262, 1042]] },
  ],
  1000,
  50,
);

/** Fachada das torres (se.webp, 1950 × 1330). */
export const TORRES = make(
  [
    { code: "BIO", gut: 48, conf: 92, points: [[1222, 236], [1246, 236], [1312, 380], [1392, 544], [1240, 520], [1066, 546], [1138, 420]] },
    { code: "SUJ", gut: 48, conf: 90, points: [[1194, 878], [1300, 872], [1438, 890], [1440, 1080], [1434, 1290], [1372, 1330], [1290, 1312], [1214, 1336], [1202, 1100]] },
    { code: "PRB", gut: 64, conf: 87, points: [[1048, 1108], [1068, 1102], [1072, 1160], [1060, 1246], [1046, 1200]] },
    { code: "SUJ", gut: 36, conf: 85, points: [[2296, 1002], [2380, 988], [2452, 984], [2456, 1090], [2440, 1142], [2380, 1112], [2298, 1086]] },
    { code: "BIO", gut: 48, conf: 91, points: [[2492, 424], [2512, 424], [2572, 540], [2640, 678], [2500, 668], [2370, 694], [2430, 560]] },
    { code: "SUJ", gut: 36, conf: 82, points: [[2562, 986], [2650, 984], [2736, 994], [2738, 1060], [2690, 1096], [2610, 1070], [2564, 1110]] },
  ],
  900,
  150,
);

/** Fachada de um prédio de apartamentos (fachada-tijolo.webp, 1000 × 1500). Fica fora dos totais da igreja. */
export const PREDIO = make(
  [
    { code: "SUJ", name: "Sujidade", gut: 36, conf: 92, points: [[318, 1412], [420, 1406], [580, 1406], [684, 1414], [664, 1446], [560, 1470], [440, 1470], [338, 1446]] },
    { code: "EFL", gut: 36, conf: 89, points: [[4, 1336], [60, 1326], [140, 1330], [196, 1344], [204, 1372], [140, 1382], [60, 1384], [6, 1376]] },
    { code: "EFL", gut: 36, conf: 87, points: [[862, 1350], [900, 1330], [960, 1328], [996, 1336], [996, 1382], [930, 1384], [872, 1374]] },
    { code: "UMD", gut: 48, conf: 83, points: [[4, 1090], [160, 1090], [314, 1090], [312, 1118], [230, 1128], [150, 1124], [4, 1126]] },
    { code: "UMD", gut: 48, conf: 81, points: [[686, 1090], [840, 1090], [996, 1090], [996, 1126], [850, 1124], [770, 1128], [688, 1118]] },
    { code: "SUJ", name: "Sujidade", gut: 27, conf: 90, points: [[324, 532], [430, 526], [570, 526], [676, 534], [660, 562], [560, 588], [440, 588], [340, 562]] },
  ],
  0,
  0,
);

export const ALL: Damage[] = [...MATRIZ, ...TORRES];
export const TOTAL_CENTS = ALL.reduce((s, d) => s + d.costCents, 0);
export const TOTAL_AREA = ALL.reduce((s, d) => s + (d.areaM2 ?? 0), 0);

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const num = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Mesmas faixas da plataforma (src/lib/pricing.ts): 64, 27 e 12. */
export const band = (gut: number) => (gut >= 64 ? "Imediata" : gut >= 27 ? "Curto prazo" : gut >= 12 ? "Médio prazo" : "Monitorar");

export type TypeRow = { code: string; name: string; color: string; count: number; area: number; cents: number };
export const BY_TYPE: TypeRow[] = Object.values(
  ALL.reduce<Record<string, TypeRow>>((m, d) => {
    const r = (m[d.code] ??= { code: d.code, name: d.name, color: d.color, count: 0, area: 0, cents: 0 });
    r.count++;
    r.area += d.areaM2 ?? 0;
    r.cents += d.costCents;
    return m;
  }, {}),
).sort((a, b) => b.cents - a.cents);
