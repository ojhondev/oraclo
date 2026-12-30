import { cn } from "@/lib/utils";
import { IMG, MATRIZ, PREDIO, TORRES, blob, type Damage } from "@/lib/hub/demo";

/* A mesma fachada em três estados: foto, danos por cima e desenho técnico. Coordenadas em pixels da imagem. */

const VIEWS = { matriz: { src: IMG.matriz, w: 1350, h: 1950, d: MATRIZ }, torres: { src: IMG.se, w: 1950, h: 1330, d: TORRES }, predio: { src: IMG.tijolo, w: 1000, h: 1500, d: PREDIO } };
export type View = keyof typeof VIEWS;
export const damagesOf = (v: View) => VIEWS[v].d;
export type Box = [number, number, number, number];

export function DamageImage({
  view = "matriz",
  damages,
  className,
  box,
  mode = "aceito",
  labels = true,
  selected,
  dim = false,
}: {
  view?: keyof typeof VIEWS;
  damages?: Damage[];
  className?: string;
  /** Recorte [x, y, largura, altura] em pixels da imagem. */
  box?: Box;
  /** aceito = contorno cheio; sugestao = tracejado da IA. */
  mode?: "aceito" | "sugestao";
  labels?: boolean;
  /** Índice do dano com os pontos de ajuste à mostra. */
  selected?: number;
  /** Escurece a foto para os danos saltarem. */
  dim?: boolean;
}) {
  const v = VIEWS[view];
  const [x, y, w, h] = box ?? [0, 0, v.w, v.h];
  const u = w / 1000;
  const list = damages ?? v.d;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className={cn("block size-full", className)}>
      <image href={v.src} width={v.w} height={v.h} preserveAspectRatio="none" />
      {dim && <rect x={x - w} y={y - h} width={w * 3} height={h * 3} fill="#10191d" fillOpacity={0.34} />}
      {list.map((d, i) => {
        const cx = d.points.reduce((s, p) => s + p[0], 0) / d.points.length;
        const cy = d.points.reduce((s, p) => s + p[1], 0) / d.points.length;
        const delay = { "--d": `${0.1 + i * 0.09}s` } as React.CSSProperties;
        const tag = mode === "sugestao" ? `${d.conf}%` : d.code;
        return (
          <g key={i}>
            {d.geometry === "area" ? (
              <>
                <path d={blob(d.points)} fill={d.color} fillOpacity={mode === "sugestao" ? 0.32 : 0.46} className="hub-in" style={{ animationDelay: `${0.35 + i * 0.09}s` }} />
                {mode === "sugestao" ? (
                  <path d={blob(d.points)} fill="none" stroke="#fff" strokeWidth={3.6 * u} strokeDasharray={`${12 * u} ${8 * u}`} strokeLinecap="round" />
                ) : (
                  <path d={blob(d.points)} fill="none" stroke={d.color} strokeWidth={4 * u} pathLength={1} className="hub-draw" style={delay} />
                )}
                {selected === i &&
                  d.points.map((p, k) => <rect key={k} x={p[0] - 6 * u} y={p[1] - 6 * u} width={12 * u} height={12 * u} rx={2.5 * u} fill="#fff" stroke={d.color} strokeWidth={3 * u} />)}
              </>
            ) : (
              <>
                <circle cx={cx} cy={cy} r={24 * u} fill={d.color} fillOpacity={0.3} />
                <circle cx={cx} cy={cy} r={12 * u} fill={d.color} stroke="#fff" strokeWidth={3.5 * u} />
              </>
            )}
            {labels && (
              <g transform={`translate(${cx} ${cy - (d.geometry === "ponto" ? 42 * u : 0)})`}>
                <rect x={-34 * u} y={-15 * u} width={68 * u} height={30 * u} rx={15 * u} fill="#fff" />
                <circle cx={-20 * u} r={5.5 * u} fill={d.color} />
                <text x={7 * u} y={5.6 * u} fontSize={15.5 * u} fontWeight={700} textAnchor="middle" fill="#142127">
                  {tag}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const Tower = () => (
  <g>
    <path d="M1262 76l-20 206h44zM1240 282h48M1228 292h72M1206 300c-8 14-8 32 2 44l14 22h84l12-22c12-12 12-32 4-44zM1206 322h118M1214 344h104" />
    <path d="M1098 474c0-54 38-102 106-108h118c66 6 108 54 110 110M1232 366l-10 88M1288 366l12 88M1160 376c-22 24-34 56-36 90M1372 378c20 24 32 54 34 88" />
    <path d="M1090 474h352M1064 500h394l-6 18H1070zM1078 518l12 34h344l12-34M1090 552h344M1098 538h330" />
    <path d="M1098 552v448M1430 552v448M1226 552v300M1276 552v300M1218 538h66M1216 852h70M1098 852h332M1094 870h340" />
    {[1112, 1330].map((x) => (
      <g key={x}>
        <path d={`M${x} 792V606a34 34 0 0 1 68 0v186zM${x - 13} 792V606a47 47 0 0 1 94 0v186`} />
        <path d={`M${x - 20} 700h16M${x + 72} 700h16M${x} 704h68`} />
        <path d={`M${x + 18} 756c0-40 4-54 16-54s16 14 16 54zM${x + 34} 702v-92`} strokeWidth={2} />
      </g>
    ))}
  </g>
);

const Win = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x - 14} 1212c30-26 128-26 156 0v20h-14c-30-20-98-20-128 0h-14zM${x} 1232v232h128v-232`} />
    <path d={`M${x + 14} 1450v-192c26-14 74-14 100 0v192zM${x + 64} 1248v202M${x - 8} 1464h144v12H${x - 8}z`} />
    <g strokeWidth={2}>
      {[0, 1].map((k) => (
        <g key={k}>
          <rect x={x + 24 + k * 48} y={1300} width={32} height={76} />
          <path d={`M${x + 40 + k * 48} 1300v76M${x + 24 + k * 48} 1325h32M${x + 24 + k * 48} 1350h32`} />
        </g>
      ))}
    </g>
  </g>
);

/** Desenho técnico da mesma fachada, traçado sobre a vista em escala. */
export function FacadeDrawing({ className, box = [0, 0, 1350, 1990], dims = false, damage = false, suggest = false, stroke = "#142127", weight = 1 }: { className?: string; box?: Box; dims?: boolean; damage?: boolean; suggest?: boolean; stroke?: string; weight?: number }) {
  const S = 3.2 * weight;
  return (
    <svg viewBox={box.join(" ")} preserveAspectRatio="xMidYMid meet" className={cn("block size-full", className)} fill="none">
      <defs>
        {MATRIZ.map((d, i) => (
          <pattern key={i} id={`hx${i}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform={`rotate(${d.code === "BIO" ? 45 : d.code === "SUJ" ? -45 : 0})`}>
            <path d="M0 0V14" stroke={d.color} strokeWidth="5" />
          </pattern>
        ))}
      </defs>
      {damage && (
        <g>
          {MATRIZ.map((d, i) =>
            d.geometry === "area" ? (
              <path key={i} d={blob(d.points)} fill={`url(#hx${i})`} stroke={d.color} strokeWidth={4} />
            ) : (
              <circle key={i} cx={d.points[0]![0]} cy={d.points[0]![1]} r={15} fill={d.color} />
            ),
          )}
        </g>
      )}
      <g transform="translate(-1000 -50)" stroke={stroke} strokeWidth={S} strokeLinejoin="round" strokeLinecap="round">
        <Tower />
        <g transform="translate(798 24)">
          <Tower />
        </g>
        {/* cruz, pináculos e frontão */}
        <path d="M1686 572V452h-52v-16h52v-40h-38v-16h38v-42h18v42h40v16h-40v40h54v16h-54v120zM1660 634c4-26 14-34 18-62h34c4 28 14 36 18 62z" />
        {[1615, 1778].map((x) => (
          <path key={x} d={`M${x - 20} 584a22 22 0 1 0 40 0a22 22 0 1 0-40 0M${x - 14} 560l-6-22 12 10 8-18 8 18 12-10-6 22M${x - 14} 640c2-18 6-24 8-34h12c2 10 6 16 8 34`} />
        ))}
        <path d="M1580 642h238l-8 26H1588zM1596 668l10 34h186l10-34M1606 702h186" />
        <path d="M1614 702c0 60-40 104-104 122-40 12-62 26-68 48M1784 702c0 60 40 104 104 122 40 12 56 26 60 48M1672 756a24 24 0 1 0 48 0a24 24 0 1 0-48 0" />
        <path d="M1404 900a28 28 0 1 1 40 26a18 18 0 1 1-10-26M1976 900a28 28 0 1 0-40 26a18 18 0 1 0 10-26" />
        <path d="M1508 1012c-6-104 82-152 187-152s194 48 188 152M1540 1018c0-84 70-128 155-128s158 44 156 128M1508 1012l34 24M1883 1012l-32 24" />
        {/* medalhão */}
        <circle cx="1695" cy="1036" r="130" />
        <circle cx="1695" cy="1036" r="112" strokeWidth={2} />
        <circle cx="1695" cy="1036" r="92" />
        <g strokeWidth={2}>
          <path d="M1640 1090c10-40 30-60 50-62 6-26 26-26 28 0 22 8 34 36 34 66M1660 1000c10-18 30-24 44-18M1724 1010h50v60h-50zM1736 1010v60M1749 1010v60M1762 1010v60M1724 1040h50M1632 1050c14-10 24-10 34 0M1636 1074c10-8 20-8 30 0" />
          <path d="M1672 910c-8-22 0-34 23-36 23 2 31 14 23 36-8 12-38 12-46 0zM1610 1152c-26-8-24-36-4-40M1780 1152c26-8 24-36 4-40M1660 1172c14 20 56 20 70 0" />
        </g>
        {/* entablamento e corpo */}
        <path d="M1400 1062h168M1822 1062h162M1400 1080h168M1822 1080h162M1400 1096h176M1814 1096h170M1400 1010h108M1882 1010h102" />
        <path d="M1014 1020h300l10 22H1030zM1030 1042l24 44h270M1054 1086h262M1072 1064h248M2310 1032h-300l-10 20h296zM2296 1052l-24 38h-268M2272 1090h-262" />
        <path d="M1088 1090v806M2238 1092v806M1206 1140v620M1258 1140v620M2128 1150v620M2176 1150v620M1198 1118h68l-6 22h-56zM2120 1128h64l-6 22h-52zM1196 1760h72v34h-72zM2118 1770h68v34h-68z" />
        <path d="M1400 1096v700M1984 1096v700M1300 1140v-54M2106 1140v-54" />
        {[1356, 2060].map((x) => (
          <g key={x}>
            <path d={`M${x - 48} 1104h96l-10 24h-76zM${x - 34} 1128c-6 220-6 420-4 632M${x + 34} 1128c6 220 6 420 4 632M${x - 38} 1552h76M${x - 38} 1564h76M${x - 52} 1760h104v16H${x - 52}zM${x - 62} 1776h124v24H${x - 62}zM${x - 54} 1800v96M${x + 54} 1800v96`} />
            <path d={`M${x - 44} 1106c-10 0-14 14-2 18M${x + 44} 1106c10 0 14 14 2 18`} strokeWidth={2} />
          </g>
        ))}
        {[
          [1122, 1212],
          [1122, 1574],
          [2204, 1240],
          [2204, 1590],
        ].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <path d={`M${x! - 18} ${y! - 48}h36v28l6 20-6 20v28h-36v-28l-6-20 6-20z`} />
            <path d={`M${x} ${y! - 32}c14 20 14 44 0 64-14-20-14-44 0-64z`} strokeWidth={2} />
          </g>
        ))}
        <path d="M1284 1478v-196c0-28 14-44 32-52M1296 1466v-180c0-18 8-32 20-38M2110 1226c14 10 24 26 24 52v200M2110 1244c8 8 12 20 12 38v184" />
        <Win x={1416} />
        <Win x={1846} />
        {/* portada */}
        <path d="M1526 1922v-396l-10-28c40 0 60-8 78-34 30-10 60-6 78 12h46c18-18 48-22 78-12 18 26 38 34 78 34l-10 28v396" />
        <path d="M1602 1922v-352c32-44 154-44 188 0v352M1584 1922v-368c40-56 180-56 224 0v368M1696 1540v382M1602 1636h188M1602 1652h188" />
        <g strokeWidth={2}>
          {[1614, 1706].map((x) => (
            <path key={x} d={`M${x} 1572h74v50h-74zM${x + 14} 1582h46v30h-46zM${x} 1664h74v78h-74zM${x + 14} 1678h46v50h-46zM${x} 1756h74v78h-74zM${x + 14} 1770h46v50h-46zM${x} 1848h74v66h-74zM${x + 14} 1860h46v42h-46z`} />
          ))}
          <path d="M1540 1540c22 6 22 26 4 30M1556 1590c-14 40-14 80 0 110M1546 1610c10 20 10 60 0 80M1852 1540c-22 6-22 26-4 30M1836 1590c14 40 14 80 0 110M1846 1610c-10 20-10 60 0 80" />
          <path d="M1674 1250c-4-20 6-30 22-32 16 2 26 12 22 32zM1660 1268c-22 6-34 26-28 52 6 22-10 40-6 66 6 30 34 44 70 46 36-2 66-16 70-46 4-26-12-44-6-66 6-26-8-46-30-52-22-8-48-8-70 0zM1696 1290c-24 10-30 40-22 64 6 14 38 14 44 0 8-24 2-54-22-64zM1626 1340c-28-14-46 0-44 22 10 10 26 6 30-6M1766 1340c28-14 48 0 46 22-10 10-26 6-30-6M1584 1380c-16 26-8 50 14 60-30 6-48 24-46 46M1808 1380c16 26 8 50-14 60 30 6 48 24 46 46M1640 1450c20 20 92 20 112 0" />
        </g>
        <path d="M1404 1872h122M1866 1872h122M1070 1896h340M1986 1896h270M1062 1922h1200M1040 1940h1246" />
      </g>
      {suggest && (
        <g stroke="#ff4400" strokeWidth={6} strokeDasharray="18 12" fill="#ff4400" fillOpacity={0.12}>
          <rect x={392} y={1130} width={176} height={310} rx={10} />
          <rect x={822} y={1130} width={176} height={310} rx={10} />
        </g>
      )}
      {dims && (
        <g stroke="#ff4400" strokeWidth={3}>
          <path d="M88 1925h1150M88 1905v40M400 1912v26M984 1912v26M1238 1905v40M1312 30v1842M1292 30h40M1292 970h40M1292 1872h40" />
          <g fill="#ff4400" stroke="none" fontSize="34" fontWeight={700} textAnchor="middle">
            <text x="244" y="1966">3,12</text>
            <text x="692" y="1966">5,84</text>
            <text x="1111" y="1966">2,54</text>
            <text transform="translate(1300 500) rotate(-90)">9,40</text>
            <text transform="translate(1300 1420) rotate(-90)">9,02</text>
          </g>
        </g>
      )}
    </svg>
  );
}
