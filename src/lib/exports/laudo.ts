import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { fmtArea, fmtLength, fmtMmPerPixel } from "@/lib/geometry";
import { fmtDate } from "@/lib/format";
import { protectionLevels, purposes, severities, siteKinds, vistaKinds } from "@/lib/labels";
import { fmtBRL, unitLabels } from "@/lib/pricing";
import type { Diagnosis } from "@/lib/diagnosis";
import type { schema } from "@/lib/db";
import { col, drawDamages, fit, wrap } from "./pdf";
import { fmtPrecision } from "@/lib/rectify";
import { LOGO_PNG_BASE64 } from "./logo";
import { paragraphs, type LaudoText } from "@/lib/laudo-text";

const A4: [number, number] = [595.28, 841.89];
const M = 48;
const INK = rgb(0.086, 0.094, 0.106);
const MUTED = rgb(0.42, 0.42, 0.42);
const LINE = rgb(0.82, 0.82, 0.82);
const SOFT = rgb(0.955, 0.955, 0.955);

type Site = typeof schema.sites.$inferSelect;

export type LaudoInput = {
  site: Site;
  dx: Diagnosis;
  author: { name: string; professionalId: string | null };
  orgName: string;
  /**
   * Escritório que emite o laudo (marca e dados do cliente do ArchRay). Com logo, ele vai na capa no
   * lugar do ArchRay, que fica só como "gerado com ArchRay" no rodapé.
   */
  office?: { name: string; legalName?: string | null; document?: string | null; registry?: string | null; contact?: string | null; logo?: Uint8Array | null };
  /** Imagem de cada vista (id → bytes). Vistas sem imagem saem só com a tabela. */
  images: Map<string, Uint8Array>;
  /** Texto final do laudo (padrão + rascunho do profissional). */
  text: LaudoText;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const qtyText = (geometry: string, d: { areaM2: number | null; lengthM: number | null }) =>
  geometry === "area" ? fmtArea(d.areaM2) : geometry === "linha" ? fmtLength(d.lengthM) : "1 un.";

/**
 * Laudo de estado de conservação (A4): capa, identificação, metodologia, resumo, vistas com
 * os danos desenhados, tabela de danos com prioridade GUT, orçamento estimado e assinatura.
 */
export async function buildLaudo({ site, dx, author, orgName, office, images, text: t }: LaudoInput) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${t.title} — ${site.name}`);
  pdf.setAuthor(t.signerName || author.name);
  pdf.setCreator("ArchRay");
  pdf.setProducer("ArchRay");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const archrayLogo = await pdf.embedPng(Buffer.from(LOGO_PNG_BASE64, "base64"));
  // logo do escritório (PNG ou JPG); ilegível ou ausente: o nome do escritório em texto
  let officeLogo: PDFImage | null = null;
  if (office?.logo) {
    try {
      const b = office.logo;
      officeLogo = b[0] === 0x89 && b[1] === 0x50 ? await pdf.embedPng(b) : await pdf.embedJpg(b);
    } catch {
      officeLogo = null;
    }
  }
  const officeName = office?.legalName || office?.name || orgName;
  const officeLine = [officeName, office?.document && `CNPJ/CPF ${office.document}`, office?.registry].filter(Boolean).join(" · ");
  const [PW, PH] = A4;
  const CW = PW - 2 * M;
  const typeById = new Map(dx.types.map((t) => [t.id, t]));
  const today = fmtDate(new Date());

  // imagens embutidas antes de montar as páginas
  const embedded = new Map<string, PDFImage>();
  for (const v of dx.vistas) {
    const bytes = images.get(v.id);
    if (!bytes) continue;
    try {
      embedded.set(v.id, v.contentType === "image/png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes));
    } catch {
      // imagem ilegível: a vista sai sem figura
    }
  }

  // ID do dano igual ao da prancha: código + ordem dentro da vista
  const idOf = new Map<string, string>();
  for (const v of dx.vistas) {
    dx.damages.filter((d) => d.orthophotoId === v.id).forEach((d, i) => idOf.set(d.id, `${d.type.code}-${i + 1}`));
  }

  let sec = 0;
  const nextSec = () => `${++sec}`;
  let page!: PDFPage;
  let y = 0;
  const newPage = () => {
    page = pdf.addPage(A4);
    y = PH - M;
  };
  const ensure = (h: number) => {
    if (y - h < M + 24) newPage();
  };
  const text = (t: string, o: { size?: number; f?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; w?: number } = {}) => {
    const size = o.size ?? 9.5;
    const f = o.f ?? font;
    page.drawText(fit(f, t, size, o.w ?? CW), { x: o.x ?? M, y, size, font: f, color: o.color ?? INK });
  };
  const para = (t: string, size = 9.5, lead = 13.5) => {
    for (const l of wrap(font, t, size, CW)) {
      ensure(lead);
      page.drawText(l, { x: M, y, size, font, color: INK });
      y -= lead;
    }
    y -= 5;
  };
  const heading = (n: string, t: string) => {
    ensure(60);
    y -= 6;
    page.drawText(n, { x: M, y, size: 10, font: bold, color: MUTED });
    page.drawText(t.toUpperCase(), { x: M + 20, y, size: 11, font: bold, color: INK });
    y -= 8;
    page.drawLine({ start: { x: M, y }, end: { x: PW - M, y }, color: INK, thickness: 0.8 });
    y -= 18;
  };

  /* ───────────── Capa ───────────── */
  newPage();
  if (officeLogo) {
    // cabe numa caixa de 160×44 pt, sem distorcer
    const s = Math.min(160 / officeLogo.width, 44 / officeLogo.height);
    page.drawImage(officeLogo, { x: M, y: PH - M - officeLogo.height * s, width: officeLogo.width * s, height: officeLogo.height * s });
  } else if (office) {
    page.drawText(fit(bold, officeName, 14, CW), { x: M, y: PH - M - 14, size: 14, font: bold, color: INK });
  } else {
    const lh = 16;
    page.drawImage(archrayLogo, { x: M, y: PH - M - lh, width: (archrayLogo.width / archrayLogo.height) * lh, height: lh });
  }
  if (office?.contact) page.drawText(fit(font, office.contact, 8, CW), { x: M, y: PH - M - 60, size: 8, font, color: MUTED });
  // ArchRay como ferramenta: discreto, no pé da capa
  if (office) {
    const lh2 = 9;
    page.drawText("Gerado com", { x: M, y: M - 2, size: 7.5, font, color: MUTED });
    page.drawImage(archrayLogo, { x: M + font.widthOfTextAtSize("Gerado com ", 7.5), y: M - 3.5, width: (archrayLogo.width / archrayLogo.height) * lh2, height: lh2 });
  }
  y = PH - 250;
  page.drawText(fit(bold, t.title.toUpperCase(), 11, CW), { x: M, y, size: 11, font: bold, color: MUTED });
  y -= 36;
  for (const l of wrap(bold, site.name, 26, CW).slice(0, 3)) {
    page.drawText(l, { x: M, y, size: 26, font: bold, color: INK });
    y -= 32;
  }
  text([siteKinds[site.kind], [site.address, site.city, site.state].filter(Boolean).join(", ")].filter(Boolean).join(" · "), {
    color: MUTED,
    size: 11,
  });
  y -= 40;

  const kpis: [string, string][] = [
    ["Danos apontados", String(dx.kpis.damages)],
    ["Área afetada", fmtArea(dx.kpis.areaM2)],
    ["Fissuras e linhas", fmtLength(dx.kpis.cracksM)],
    t.includeBudget ? ["Orçamento estimado", fmtBRL(dx.kpis.totalCents)] : ["Prioridade imediata", String(dx.kpis.urgent)],
  ];
  const bw = CW / 4;
  page.drawRectangle({ x: M, y: y - 52, width: CW, height: 64, color: SOFT });
  kpis.forEach(([k, v], i) => {
    page.drawText(k, { x: M + 12 + i * bw, y: y - 8, size: 8, font, color: MUTED });
    page.drawText(fit(bold, v, 15, bw - 16), { x: M + 12 + i * bw, y: y - 34, size: 15, font: bold, color: INK });
  });
  y -= 100;

  const coverRows: [string, string][] = [
    [
      "Vistoria",
      dx.campaign ? `${dx.campaign.name} · ${purposes[dx.campaign.purpose]} · ${fmtDate(dx.campaign.date)}` : "Todas as vistorias do projeto",
    ],
    [t.signerRole, [t.signerName, t.signerRegistry, t.artRrt && `ART/RRT ${t.artRrt}`].filter(Boolean).join(" · ")],
    ["Organização", officeLine],
    ["Emitido em", today],
  ];
  for (const [k, v] of coverRows) {
    page.drawText(k.toUpperCase(), { x: M, y, size: 7, font: bold, color: MUTED });
    y -= 13;
    text(v, { size: 10.5 });
    y -= 22;
  }

  /* ───────────── 1. Identificação ───────────── */
  newPage();
  heading(nextSec(), "Identificação do imóvel");
  const facts: [string, string | null][] = [
    ["Projeto", site.name],
    ["Tipo", siteKinds[site.kind]],
    ["Endereço", [site.address, site.city, site.state].filter(Boolean).join(", ") || null],
    ["Ano / período", site.period],
    ...(site.protection !== "nenhuma"
      ? ([
          ["Proteção", `${protectionLevels[site.protection]}${site.protectionBody ? ` · ${site.protectionBody}` : ""}`],
          ["Processo / inscrição", site.processNumber],
        ] as [string, string | null][])
      : []),
  ];
  for (const [k, v] of facts) {
    ensure(16);
    page.drawText(k, { x: M, y, size: 9, font, color: MUTED });
    page.drawText(fit(font, v || "—", 9.5, CW - 130), { x: M + 130, y, size: 9.5, font, color: INK });
    y -= 16;
  }
  if (site.description) {
    y -= 6;
    para(site.description);
  }
  y -= 10;

  /* ───────────── 2. Metodologia ───────────── */
  if (t.scope) {
    heading(nextSec(), "Objeto e finalidade");
    for (const p of paragraphs(t.scope)) para(p);
    y -= 10;
  }

  /* ───────────── Metodologia ───────────── */
  heading(nextSec(), "Metodologia");
  for (const p of paragraphs(t.methodology)) para(p);
  // rastreabilidade da IA (automático, não editável): quanto veio dela e que tudo foi validado
  {
    const bySource = { manual: 0, ia_contorno: 0, ia_deteccao: 0 };
    for (const d of dx.damages) bySource[d.source ?? "manual"]++;
    if (bySource.ia_contorno + bySource.ia_deteccao > 0) {
      const parts = [
        bySource.ia_deteccao > 0 && `${bySource.ia_deteccao} ${bySource.ia_deteccao === 1 ? "foi sugerido" : "foram sugeridos"} pela detecção automática`,
        bySource.ia_contorno > 0 && `${bySource.ia_contorno} ${bySource.ia_contorno === 1 ? "foi contornado" : "foram contornados"} com apoio da IA`,
      ].filter(Boolean);
      const engines = [...new Set(dx.damages.map((d) => d.aiDetector).filter(Boolean))].join(", ");
      para(
        `Uso de inteligência artificial: dos ${dx.damages.length} danos deste laudo, ${parts.join(" e ")}${engines ? ` (motor de detecção ${engines}, visão computacional executada localmente)` : ""}. Cada sugestão foi revisada individualmente e validada pelo profissional responsável, que pode ter corrigido a classe e o contorno. A IA mapeia apenas o que é visível na imagem e não substitui ensaios, prospecções nem análise estrutural.`,
      );
    }
  }
  y -= 10;

  /* ───────────── 3. Resumo ───────────── */
  heading(nextSec(), "Resumo do diagnóstico");
  for (const p of paragraphs(t.summary)) para(p);
  const prioNames = ["1 — Imediata", "2 — Curto prazo", "3 — Médio prazo", "4 — Monitorar"];
  ensure(24 + 4 * 15);
  const pc = [M, M + 200, M + 290];
  page.drawText("PRIORIDADE", { x: pc[0]!, y, size: 7, font: bold, color: MUTED });
  page.drawText("DANOS", { x: pc[1]!, y, size: 7, font: bold, color: MUTED });
  if (t.includeBudget) page.drawText("CUSTO ESTIMADO", { x: pc[2]!, y, size: 7, font: bold, color: MUTED });
  y -= 6;
  page.drawLine({ start: { x: M, y }, end: { x: M + 400, y }, color: LINE, thickness: 0.5 });
  y -= 13;
  dx.byPriority.forEach((r, i) => {
    page.drawText(prioNames[i]!, { x: pc[0]!, y, size: 9, font, color: INK });
    page.drawText(String(r.count), { x: pc[1]!, y, size: 9, font, color: INK });
    if (t.includeBudget) page.drawText(fmtBRL(r.cents), { x: pc[2]!, y, size: 9, font, color: INK });
    y -= 15;
  });

  /* ───────────── 4. Vistas ───────────── */
  dx.vistas.forEach((v, vi) => {
    newPage();
    if (vi === 0) heading(nextSec(), "Vistas e mapa de danos");
    text(`${sec}.${vi + 1}  ${v.name}`, { f: bold, size: 11 });
    y -= 14;
    text(
      [vistaKinds[v.kind], v.elementName, fmtMmPerPixel(v.mmPerPixel), plural(v.damageCount, "dano", "danos"), t.includeBudget && fmtBRL(v.costCents)].filter(Boolean).join(" · "),
      { color: MUTED, size: 8.5 },
    );
    y -= 14;
    const rt = v.rectification;
    if (rt?.precisionMm != null) {
      const checks = rt.checks?.length
        ? ` · ${rt.checks.length} conferência(s), erro médio ${Math.round(rt.checkRmsMm ?? 0)} mm`
        : " · sem medida de conferência";
      const pts = 4 + (rt.controls?.length ?? 0);
      text(`Retificação: precisão estimada ${fmtPrecision(rt.precisionMm)} (95%) · ${pts} pontos de controle${rt.lens ? " · lente corrigida" : ""}${checks}`, { color: MUTED, size: 8.5 });
      y -= 14;
    }
    const ds = dx.damages.filter((d) => d.orthophotoId === v.id);
    const img = embedded.get(v.id);
    if (img) {
      const W = v.widthPx;
      const H = v.heightPx;
      const k = Math.min(CW / W, 420 / H);
      const iw = W * k;
      const ih = H * k;
      const ix = M + (CW - iw) / 2;
      const iy = y - ih;
      page.drawImage(img, { x: ix, y: iy, width: iw, height: ih });
      page.drawRectangle({ x: ix, y: iy, width: iw, height: ih, borderColor: LINE, borderWidth: 0.5 });
      drawDamages(page, bold, ds, typeById, { ix, iy, k, ih, H });
      y = iy - 18;
    }
    // legenda da vista
    const seen = new Map<string, { name: string; color: string; geometry: string; n: number }>();
    for (const d of ds) {
      const r = seen.get(d.typeId) ?? { name: d.type.name, color: d.type.color, geometry: d.type.geometry, n: 0 };
      r.n++;
      seen.set(d.typeId, r);
    }
    let lx = M;
    for (const r of seen.values()) {
      const label = `${r.name} (${r.n})`;
      const w = 16 + font.widthOfTextAtSize(fit(font, label, 8, 200), 8) + 14;
      if (lx + w > PW - M) {
        lx = M;
        y -= 14;
        ensure(14);
      }
      const c = col(r.color);
      if (r.geometry === "linha") page.drawLine({ start: { x: lx, y: y + 3 }, end: { x: lx + 11, y: y + 3 }, color: c, thickness: 2 });
      else if (r.geometry === "ponto") page.drawCircle({ x: lx + 5, y: y + 3, size: 3, color: c });
      else page.drawRectangle({ x: lx, y: y - 1, width: 11, height: 8, color: c, opacity: 0.5, borderColor: c, borderWidth: 0.6 });
      page.drawText(fit(font, label, 8, 200), { x: lx + 16, y, size: 8, font, color: INK });
      lx += w;
    }
    if (!ds.length) text("Nenhum dano apontado nesta vista.", { color: MUTED, size: 9 });
  });

  /* ───────────── 5. Tabela de danos ───────────── */
  newPage();
  heading(nextSec(), "Danos por prioridade");
  const cols = [
    { h: "ID", x: M, w: 44 },
    { h: "DANO", x: M + 44, w: 150 },
    { h: "VISTA", x: M + 194, w: 92 },
    { h: "QTD.", x: M + 286, w: 58 },
    { h: "GRAV.", x: M + 344, w: 44 },
    { h: "GUT", x: M + 388, w: 30 },
    ...(t.includeBudget ? [{ h: "CUSTO", x: M + 418, w: CW - 418 }] : []),
  ];
  const tableHead = () => {
    for (const c of cols) {
      const x = c.h === "CUSTO" ? PW - M - bold.widthOfTextAtSize(c.h, 7) : c.x;
      page.drawText(c.h, { x, y, size: 7, font: bold, color: MUTED });
    }
    y -= 6;
    page.drawLine({ start: { x: M, y }, end: { x: PW - M, y }, color: LINE, thickness: 0.5 });
    y -= 12;
  };
  tableHead();
  if (!dx.priorities.length) para("Nenhum dano apontado.");
  for (const d of dx.priorities) {
    const rec = d.recommendation || dx.prices[d.typeId]?.treatment || "";
    const extra = [d.cause && `Causa: ${d.cause}`, rec && `Recomendação: ${rec}`].filter(Boolean).join("  ·  ");
    const extraLines = extra ? wrap(font, extra, 7.5, CW - 44).slice(0, 3) : [];
    const need = 14 + extraLines.length * 10;
    if (y - need < M + 24) {
      newPage();
      tableHead();
    }
    const cells = [
      idOf.get(d.id) ?? d.type.code,
      d.type.name,
      d.vistaName,
      qtyText(d.type.geometry, d),
      severities[d.severity],
      String(d.gut),
      ...(t.includeBudget ? [d.costCents == null ? "—" : fmtBRL(d.costCents)] : []),
    ];
    cells.forEach((c, i) => {
      const cl = cols[i]!;
      const f = i === 0 || i === 5 ? bold : font;
      if (i === 6) {
        const t = fit(f, c, 8.5, cl.w);
        page.drawText(t, { x: PW - M - f.widthOfTextAtSize(t, 8.5), y, size: 8.5, font: f, color: INK });
      } else page.drawText(fit(f, c, 8.5, cl.w - 6), { x: cl.x, y, size: 8.5, font: f, color: INK });
    });
    page.drawCircle({ x: M - 7, y: y + 3, size: 2.5, color: col(d.type.color) });
    y -= 11;
    for (const l of extraLines) {
      page.drawText(l, { x: M + 44, y, size: 7.5, font, color: MUTED });
      y -= 10;
    }
    y -= 4;
  }

  if (t.includeBudget) {
    /* ───────────── Orçamento ───────────── */
    heading(nextSec(), "Orçamento estimado do tratamento");
    const oc = [
      { h: "TRATAMENTO", x: M, w: 250 },
      { h: "QTD.", x: M + 250, w: 70 },
      { h: "UNITÁRIO", x: M + 320, w: 90 },
      { h: "TOTAL", x: M + 410, w: CW - 410 },
    ];
    ensure(30);
    for (const c of oc) {
      const x = c.h === "TOTAL" ? PW - M - bold.widthOfTextAtSize(c.h, 7) : c.x;
      page.drawText(c.h, { x, y, size: 7, font: bold, color: MUTED });
    }
    y -= 6;
    page.drawLine({ start: { x: M, y }, end: { x: PW - M, y }, color: LINE, thickness: 0.5 });
    y -= 13;
    for (const r of dx.byType) {
      ensure(26);
      const qty = r.price.unit === "un" ? `${r.count} un.` : r.price.unit === "m2" ? fmtArea(r.qty) : fmtLength(r.qty);
      page.drawText(fit(bold, r.type.name, 8.5, oc[0]!.w - 8), { x: M, y, size: 8.5, font: bold, color: INK });
      page.drawText(qty, { x: oc[1]!.x, y, size: 8.5, font, color: INK });
      page.drawText(`${fmtBRL(r.price.priceCents)}/${unitLabels[r.price.unit]}`, { x: oc[2]!.x, y, size: 8.5, font, color: INK });
      const tt = fmtBRL(r.cents);
      page.drawText(tt, { x: PW - M - font.widthOfTextAtSize(tt, 8.5), y, size: 8.5, font, color: INK });
      y -= 10;
      if (r.price.treatment) {
        page.drawText(fit(font, r.price.treatment, 7.5, oc[0]!.w + 60), { x: M, y, size: 7.5, font, color: MUTED });
        y -= 10;
      }
      y -= 5;
    }
    ensure(30);
    page.drawLine({ start: { x: M, y: y + 4 }, end: { x: PW - M, y: y + 4 }, color: INK, thickness: 0.8 });
    y -= 10;
    page.drawText("TOTAL ESTIMADO", { x: M, y, size: 9.5, font: bold, color: INK });
    const tot = fmtBRL(dx.kpis.totalCents);
    page.drawText(tot, { x: PW - M - bold.widthOfTextAtSize(tot, 12), y, size: 12, font: bold, color: INK });
    y -= 22;
    para("Valores de referência da tabela do escritório, sujeitos a confirmação após levantamento detalhado e definição do projeto de intervenção.", 8);
  }

  if (t.conclusion) {
    heading(nextSec(), "Conclusões e recomendações");
    for (const p of paragraphs(t.conclusion)) para(p);
    y -= 10;
  }
  if (t.limitations) {
    heading(nextSec(), "Ressalvas e limitações");
    for (const p of paragraphs(t.limitations)) para(p);
    y -= 10;
  }

  /* ───────────── Assinatura ───────────── */
  ensure(110);
  y -= 50;
  page.drawLine({ start: { x: M, y }, end: { x: M + 240, y }, color: INK, thickness: 0.6 });
  y -= 13;
  text(t.signerName, { f: bold, size: 9.5 });
  y -= 12;
  text([t.signerRegistry, t.artRrt && `ART/RRT ${t.artRrt}`, officeName].filter(Boolean).join(" · "), { color: MUTED, size: 8.5 });
  y -= 12;
  text(`${t.signerRole} · ${today}`, { color: MUTED, size: 8.5 });

  /* ── rodapé em todas as páginas (menos a capa) ── */
  const all = pdf.getPages();
  all.forEach((p, i) => {
    if (i === 0) return;
    const foot = fit(font, [office ? officeName : null, site.name, t.title, today].filter(Boolean).join(" · "), 7.5, CW - 60);
    p.drawLine({ start: { x: M, y: M - 6 }, end: { x: PW - M, y: M - 6 }, color: LINE, thickness: 0.5 });
    p.drawText(foot, { x: M, y: M - 18, size: 7.5, font, color: MUTED });
    const pn = `${i + 1} / ${all.length}`;
    p.drawText(pn, { x: PW - M - font.widthOfTextAtSize(pn, 7.5), y: M - 18, size: 7.5, font, color: MUTED });
  });

  return pdf.save();
}
