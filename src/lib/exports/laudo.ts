import "server-only";
import { PDFDocument, StandardFonts, clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { fmtArea, fmtLength, fmtMmPerPixel } from "@/lib/geometry";
import { fmtDate } from "@/lib/format";
import { protectionLevels, purposes, severities, siteKinds, vistaKinds } from "@/lib/labels";
import { fmtMoney, unitLabels } from "@/lib/pricing";
import type { Diagnosis } from "@/lib/diagnosis";
import type { schema } from "@/lib/db";
import { col, drawDamages, fit, wrap } from "./pdf";
import { fmtPrecision } from "@/lib/rectify";
import { LOGO_PNG_BASE64 } from "./logo";
import { aiStatement, lines, paragraphs, type LaudoText } from "@/lib/laudo-text";
import { accentOf, accentText, actionPlan, conservationOf, cropOf, damageTags, docSections, inkOn, tagPrefix } from "@/lib/laudo-doc";

const A4: [number, number] = [595.28, 841.89];
const M = 48;
const INK = rgb(0.086, 0.094, 0.106);
const MUTED = rgb(0.42, 0.42, 0.42);
const LINE = rgb(0.82, 0.82, 0.82);
const SOFT = rgb(0.955, 0.955, 0.955);
const LEVELS = [
  { level: 1, gut: "64 ou mais", color: "#ff4400" },
  { level: 2, gut: "27 a 63", color: "#f2b81d" },
  { level: 3, gut: "12 a 26", color: "#5aa9e6" },
  { level: 4, gut: "Menos de 12", color: "#9aa8ae" },
];

type Site = typeof schema.sites.$inferSelect;

export type LaudoInput = {
  site: Site;
  dx: Diagnosis;
  author: { name: string; professionalId: string | null };
  orgName: string;
  /**
   * Escritório que emite o laudo (marca e dados do cliente do HubScan). Com logo, ele vai na capa no
   * lugar do HubScan, que fica só como "gerado com HubScan" no rodapé.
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
 * Laudo técnico em A4. Mesmas seções e mesma numeração da página interativa (docSections): folha de rosto, índice,
 * identificação, vistoria, diagnóstico, mapa, um registro por dano, plano de ação, conclusão e assinatura.
 * Nenhum texto do profissional é cortado: o que não cabe quebra de linha ou de página.
 */
export async function buildLaudo({ site, dx, author, orgName, office, images, text: t }: LaudoInput) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${t.title} — ${site.name}`);
  pdf.setAuthor(t.signerName || author.name);
  pdf.setCreator("HubScan");
  pdf.setProducer("HubScan");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const hubLogo = await pdf.embedPng(Buffer.from(LOGO_PNG_BASE64, "base64"));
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
  const [PW, PH] = A4;
  const CW = PW - 2 * M;
  const accent = accentOf(t.accent);
  const ACCENT = col(accent);
  const ACCENT_TEXT = col(accentText(accent));
  const ON_ACCENT = col(inkOn(accent));
  const typeById = new Map(dx.types.map((x) => [x.id, x]));
  const issued = fmtDate(t.issueDate || new Date());
  const number = t.docNumber && `${t.docNumber}${t.revision ? ` · Rev. ${t.revision}` : ""}`;
  const place = [site.address, site.city, site.state].filter(Boolean).join(", ");
  const deadline = (level: number) => [t.deadline1, t.deadline2, t.deadline3, t.deadline4][level - 1] ?? "";
  const tags = damageTags(dx.vistas, dx.damages);
  const recommendation = (d: Diagnosis["damages"][number]) => d.recommendation || dx.prices[d.typeId]?.treatment || null;
  const plan = actionPlan(dx.priorities.map((d) => ({ tag: tags.get(d.id) ?? d.type.code, level: d.priority.level, name: d.type.name, recommendation: recommendation(d), areaM2: d.type.geometry === "area" ? d.areaM2 : null, lengthM: d.type.geometry === "linha" ? d.lengthM : null })));
  const sections = docSections(t, { views: dx.vistas.length > 0, damages: dx.priorities.length > 0, budget: t.includeBudget && dx.byType.length > 0 });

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

  let page!: PDFPage;
  let y = 0;
  const BOTTOM = M + 24;
  const newPage = () => {
    page = pdf.addPage(A4);
    y = PH - M - 26; // o cabeçalho corrente entra no fim
  };
  const ensure = (h: number) => {
    if (y - h < BOTTOM) newPage();
  };
  type Opt = { size?: number; f?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; w?: number; lead?: number };
  /** Texto com quebra de linha e de página. */
  const flow = (txt: string, { size = 10, f = font, color = INK, x = M, w = CW, lead = size * 1.42 }: Opt = {}) => {
    for (const l of wrap(f, txt, size, w)) {
      ensure(lead);
      page.drawText(l, { x, y, size, font: f, color });
      y -= lead;
    }
  };
  const para = (txt: string, o: Opt = {}) => {
    flow(txt, o);
    y -= 6;
  };
  const paras = (txt: string, o?: Opt) => paragraphs(txt).forEach((p) => para(p, o));
  const sub = (title: string) => {
    ensure(46);
    y -= 8;
    page.drawText(fit(bold, title, 11, CW), { x: M, y, size: 11, font: bold, color: INK });
    y -= 17;
  };
  const list = (items: string[]) => {
    for (const it of items) {
      ensure(15);
      page.drawText("•", { x: M + 2, y, size: 10, font, color: ACCENT_TEXT });
      flow(it, { x: M + 14, w: CW - 14 });
      y -= 2;
    }
    y -= 6;
  };
  /** Quadro de dados: rótulo à esquerda, valor à direita, um fio por linha. */
  const rows = (rs: [string, string | null | undefined][]) => {
    for (const [k, v] of rs) {
      if (!v) continue;
      const ls = wrap(bold, v, 10, CW - 150);
      ensure(ls.length * 14 + 8);
      page.drawText(k, { x: M, y, size: 9, font, color: MUTED });
      for (const l of ls) {
        page.drawText(l, { x: M + 150, y, size: 10, font: bold, color: INK });
        y -= 14;
      }
      page.drawLine({ start: { x: M, y: y + 5 }, end: { x: PW - M, y: y + 5 }, color: LINE, thickness: 0.5 });
      y -= 9;
    }
    y -= 4;
  };
  const pageOf = new Map<string, number>();
  const heading = (id: string, fresh = false) => {
    const s = sections.find((x) => x.id === id);
    if (!s) return;
    if (fresh || y - (id === "diagnostico" ? 260 : 110) < BOTTOM) newPage();
    else y -= 18;
    pageOf.set(id, pdf.getPageCount());
    page.drawText(`${s.n}.`, { x: M, y, size: 16, font: bold, color: ACCENT_TEXT });
    page.drawText(fit(bold, s.title, 16, CW - 28), { x: M + (s.n > 9 ? 30 : 22), y, size: 16, font: bold, color: INK });
    y -= 9;
    page.drawLine({ start: { x: M, y }, end: { x: PW - M, y }, color: ACCENT, thickness: 1.2 });
    y -= 22;
  };
  type Cell = { txt: string; bold?: boolean; right?: boolean; dot?: string };
  /** Tabela com quebra de linha nas células e cabeçalho repetido a cada página. */
  const table = (cols: { h: string; w: number; right?: boolean }[], body: Cell[][]) => {
    const xs = cols.map((_, i) => M + cols.slice(0, i).reduce((s, c) => s + c.w, 0));
    const head = () => {
      page.drawRectangle({ x: M, y: y - 6, width: CW, height: 18, color: SOFT });
      cols.forEach((c, i) => page.drawText(c.h, { x: c.right ? xs[i]! + c.w - 6 - bold.widthOfTextAtSize(c.h, 8) : xs[i]! + 6, y, size: 8, font: bold, color: MUTED }));
      y -= 20;
    };
    ensure(48);
    head();
    for (const r of body) {
      const ls = r.map((c, i) => wrap(c.bold ? bold : font, c.txt, 9, cols[i]!.w - (c.dot ? 22 : 12)));
      const h = Math.max(...ls.map((l) => l.length)) * 12.5;
      if (y - h < BOTTOM) {
        newPage();
        head();
      }
      r.forEach((c, i) => {
        const f = c.bold ? bold : font;
        if (c.dot) page.drawRectangle({ x: xs[i]! + 6, y: y - 0.5, width: 7, height: 7, color: col(c.dot) });
        ls[i]!.forEach((l, j) => page.drawText(l, { x: cols[i]!.right ? xs[i]! + cols[i]!.w - 6 - f.widthOfTextAtSize(l, 9) : xs[i]! + (c.dot ? 18 : 6), y: y - j * 12.5, size: 9, font: f, color: INK }));
      });
      y -= h;
      page.drawLine({ start: { x: M, y: y + 5 }, end: { x: PW - M, y: y + 5 }, color: LINE, thickness: 0.5 });
      y -= 9;
    }
    y -= 6;
  };

  /* ───────────── Folha de rosto ───────────── */
  page = pdf.addPage(A4);
  if (officeLogo) {
    // cabe numa caixa de 170×46 pt, sem distorcer
    const s = Math.min(170 / officeLogo.width, 46 / officeLogo.height);
    page.drawImage(officeLogo, { x: M, y: PH - M - officeLogo.height * s, width: officeLogo.width * s, height: officeLogo.height * s });
  } else {
    page.drawText(fit(bold, officeName, 15, CW * 0.6), { x: M, y: PH - M - 16, size: 15, font: bold, color: INK });
  }
  if (number) {
    const n = fit(bold, `Laudo nº ${number}`, 10, CW * 0.38);
    page.drawText(n, { x: PW - M - bold.widthOfTextAtSize(n, 10), y: PH - M - 14, size: 10, font: bold, color: INK });
  }
  const nameLines = wrap(bold, site.name, 28, CW - 40).slice(0, 4);
  const titleLines = wrap(font, t.title, 13, CW - 40).slice(0, 3);
  const placeLines = wrap(font, [siteKinds[site.kind], place].filter(Boolean).join(" · "), 10.5, CW - 40).slice(0, 2);
  const bandH = 56 + titleLines.length * 18 + nameLines.length * 33 + placeLines.length * 15;
  const bandTop = PH - 122;
  page.drawRectangle({ x: 0, y: bandTop - bandH, width: PW, height: bandH, color: ACCENT });
  y = bandTop - 34;
  for (const l of titleLines) {
    page.drawText(l, { x: M, y, size: 13, font, color: ON_ACCENT });
    y -= 18;
  }
  y -= 16;
  for (const l of nameLines) {
    page.drawText(l, { x: M, y, size: 28, font: bold, color: ON_ACCENT });
    y -= 33;
  }
  y += 8;
  for (const l of placeLines) {
    page.drawText(l, { x: M, y, size: 10.5, font, color: ON_ACCENT });
    y -= 15;
  }
  y = bandTop - bandH - 26;
  const coverRows: [string, string | null | undefined][] = [
    ["Contratante", [t.clientName, t.clientDocument].filter(Boolean).join(" · ")],
    ["Vistoria", dx.campaign ? `${fmtDate(dx.campaign.date)} · ${dx.campaign.name}` : "Todas as vistorias do projeto"],
    ["Data de emissão", issued],
    [t.signerRole, [t.signerName, t.signerRegistry].filter(Boolean).join(" · ")],
    ["ART/RRT", t.artRrt],
    ["Elaborado por", officeName],
  ];
  const shown = coverRows.filter(([, v]) => v);
  const rowsH = shown.reduce((s, [, v]) => s + wrap(bold, v!, 10, CW - 150).length * 14 + 9, 0);
  const hero = dx.vistas[0];
  const heroImg = hero && embedded.get(hero.id);
  const photoH = y - rowsH - (M + 72);
  if (heroImg && photoH > 120) {
    const k = Math.min(CW / hero.widthPx, photoH / hero.heightPx);
    page.drawImage(heroImg, { x: M, y: y - hero.heightPx * k, width: hero.widthPx * k, height: hero.heightPx * k });
    y -= hero.heightPx * k + 24;
  }
  rows(coverRows);
  // HubScan como ferramenta: discreto, no pé da capa
  page.drawText("Gerado com", { x: M, y: M - 18, size: 7.5, font, color: MUTED });
  page.drawImage(hubLogo, { x: M + font.widthOfTextAtSize("Gerado com ", 7.5), y: M - 19.5, width: (hubLogo.width / hubLogo.height) * 7.5, height: 7.5 });

  /* ───────────── Índice (preenchido no fim, quando as páginas são conhecidas) ───────────── */
  newPage();
  const index = page;

  /* ───────────── Identificação ───────────── */
  heading("identificacao", true);
  sub("Imóvel");
  rows([
    ["Nome", site.name],
    ["Tipo", siteKinds[site.kind]],
    ["Endereço", place],
    ["Ano ou período", site.period],
    ["Proteção", site.protection !== "nenhuma" ? [protectionLevels[site.protection], site.protectionBody].filter(Boolean).join(" · ") : null],
    ["Processo ou inscrição", site.protection !== "nenhuma" ? site.processNumber : null],
  ]);
  if (t.clientName) {
    sub("Contratante");
    rows([["Nome", t.clientName], ["CNPJ ou CPF", t.clientDocument], ["Contato", t.clientContact]]);
  }
  if (t.building || site.description) {
    sub("Descrição técnica do imóvel");
    paras(t.building || site.description!);
  }
  if (t.history) {
    sub("Histórico de obras, reformas e manutenção");
    paras(t.history);
  }
  if (t.documents) {
    sub("Documentos analisados");
    list(lines(t.documents));
  }

  if (t.scope) {
    heading("objeto");
    paras(t.scope);
  }

  /* ───────────── Vistoria e metodologia ───────────── */
  heading("vistoria");
  rows([
    ["Vistoria", dx.campaign ? dx.campaign.name : "Todas as vistorias do projeto"],
    ["Data", dx.campaign && fmtDate(dx.campaign.date)],
    ["Finalidade da visita", dx.campaign && purposes[dx.campaign.purpose]],
    ["Acompanharam a vistoria", t.companions],
  ]);
  if (t.conditions) {
    sub("Condições da vistoria");
    paras(t.conditions);
  }
  if (t.equipment) {
    sub("Equipamentos e recursos");
    list(lines(t.equipment));
  }
  sub("Metodologia");
  // sem orçamento no laudo, o parágrafo padrão que o explica também sai
  paragraphs(t.methodology).filter((p) => t.includeBudget || !p.startsWith("O orçamento é estimativo")).forEach((p) => para(p));
  const ai = aiStatement(dx.damages);
  if (ai) para(ai);
  if (t.references) {
    sub("Normas e referências adotadas");
    list(lines(t.references));
  }
  sub("Critérios de prioridade");
  para("Gravidade × urgência × tendência. A gravidade vale de 2 a 5; a urgência e a tendência, de 1 a 5.");
  table(
    [{ h: "Prioridade", w: 90 }, { h: "Pontuação GUT", w: 120 }, { h: "Prazo adotado neste laudo", w: CW - 210 }],
    LEVELS.map((l) => [{ txt: String(l.level), bold: true, dot: l.color }, { txt: l.gut }, { txt: deadline(l.level) }]),
  );

  /* ───────────── Diagnóstico ───────────── */
  heading("diagnostico");
  const state = conservationOf(t.conservation);
  if (state) {
    ensure(60);
    page.drawRectangle({ x: M, y: y - 34, width: CW, height: 46, borderColor: col(state.color), borderWidth: 1.4 });
    page.drawText("Estado geral de conservação", { x: M + 14, y: y - 4, size: 8.5, font, color: MUTED });
    page.drawText(state.name, { x: M + 14, y: y - 23, size: 15, font: bold, color: col(state.color) });
    page.drawText(fit(font, state.hint, 9.5, CW - 150), { x: M + 130, y: y - 20, size: 9.5, font, color: INK });
    y -= 56;
  }
  paras(t.summary);
  const kpis: [string, string][] = [
    ["Danos registrados", String(dx.kpis.damages)],
    ["De prioridade 1", String(dx.kpis.urgent)],
    ["Área afetada", fmtArea(dx.kpis.areaM2)],
    t.includeBudget ? ["Custo estimado", fmtMoney(dx.kpis.totalCents)] : ["Fissuras e linhas", fmtLength(dx.kpis.cracksM)],
  ];
  ensure(70);
  kpis.forEach(([k, v], i) => {
    const x = M + (i * CW) / 4;
    page.drawText(fit(bold, v, 16, CW / 4 - 8), { x, y: y - 14, size: 16, font: bold, color: INK });
    page.drawText(k, { x, y: y - 28, size: 8.5, font, color: MUTED });
  });
  y -= 52;
  table(
    [{ h: "Prioridade", w: 90 }, { h: "Danos", w: 70 }, { h: "Prazo", w: CW - (t.includeBudget ? 260 : 160) }, ...(t.includeBudget ? [{ h: "Custo estimado", w: 100, right: true }] : [])],
    LEVELS.map((l, i) => [{ txt: String(l.level), bold: true, dot: l.color }, { txt: String(dx.byPriority[i]?.count ?? 0) }, { txt: deadline(l.level) }, ...(t.includeBudget ? [{ txt: fmtMoney(dx.byPriority[i]?.cents ?? 0) }] : [])]),
  );

  /* ───────────── Mapa de danos ───────────── */
  dx.vistas.forEach((v, vi) => {
    if (vi === 0) heading("mapa", true);
    else newPage();
    page.drawText(fit(bold, `${dx.vistas.length > 1 ? `Vista ${vi + 1} (V${vi + 1}): ` : ""}${v.name}`, 11.5, CW), { x: M, y, size: 11.5, font: bold, color: INK });
    y -= 15;
    flow([vistaKinds[v.kind], v.elementName, fmtMmPerPixel(v.mmPerPixel), plural(v.damageCount, "dano", "danos"), t.includeBudget && fmtMoney(v.costCents)].filter(Boolean).join(" · "), { color: MUTED, size: 9 });
    const rt = v.rectification;
    if (rt?.precisionMm != null) {
      const checks = rt.checks?.length ? ` · ${rt.checks.length} conferência(s), erro médio ${Math.round(rt.checkRmsMm ?? 0)} mm` : " · sem medida de conferência";
      const pts = 4 + (rt.controls?.length ?? 0);
      flow(`Retificação: precisão estimada ${fmtPrecision(rt.precisionMm)} (95%) · ${pts} pontos de controle${rt.lens ? " · lente corrigida" : ""}${checks}`, { color: MUTED, size: 9 });
    }
    y -= 4;
    const ds = dx.damages.filter((d) => d.orthophotoId === v.id);
    const img = embedded.get(v.id);
    if (img) {
      const W = v.widthPx;
      const H = v.heightPx;
      const k = Math.min(CW / W, (y - BOTTOM - 70) / H);
      const iw = W * k;
      const ih = H * k;
      const ix = M + (CW - iw) / 2;
      const iy = y - ih;
      page.drawImage(img, { x: ix, y: iy, width: iw, height: ih });
      page.drawRectangle({ x: ix, y: iy, width: iw, height: ih, borderColor: LINE, borderWidth: 0.5 });
      drawDamages(page, bold, ds, typeById, { ix, iy, k, ih, H, prefix: tagPrefix(dx.vistas, vi) });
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
      const w = 16 + font.widthOfTextAtSize(fit(font, label, 8.5, 230), 8.5) + 14;
      if (lx + w > PW - M) {
        lx = M;
        y -= 14;
        ensure(14);
      }
      const c = col(r.color);
      if (r.geometry === "linha") page.drawLine({ start: { x: lx, y: y + 3 }, end: { x: lx + 11, y: y + 3 }, color: c, thickness: 2 });
      else if (r.geometry === "ponto") page.drawCircle({ x: lx + 5, y: y + 3, size: 3, color: c });
      else page.drawRectangle({ x: lx, y: y - 1, width: 11, height: 8, color: c, opacity: 0.5, borderColor: c, borderWidth: 0.6 });
      page.drawText(fit(font, label, 8.5, 230), { x: lx + 16, y, size: 8.5, font, color: INK });
      lx += w;
    }
    if (!ds.length) flow("Nenhum dano apontado nesta vista.", { color: MUTED, size: 9.5 });
  });

  /* ───────────── Registro dos danos ───────────── */
  if (dx.priorities.length) {
    heading("fichas", true);
    const PWD = 168;
    const PHT = 126;
    for (const d of dx.priorities) {
      const v = dx.vistas.find((x) => x.id === d.orthophotoId);
      const img = v && embedded.get(v.id);
      const x = img ? M + PWD + 16 : M;
      const w = PW - M - x;
      const lv = LEVELS[d.priority.level - 1]!;
      const score = d.gut / (d.urgency * d.trend);
      const rec = recommendation(d);
      const data: [string, string][] = [
        ["Local", [d.elementName && d.elementName !== d.vistaName && d.elementName, d.vistaName].filter(Boolean).join(", ")],
        ["Tamanho", d.type.geometry === "ponto" ? "Ponto isolado" : qtyText(d.type.geometry, d)],
        ["Gravidade", severities[d.severity]],
        ["GUT", `${score} × ${d.urgency} × ${d.trend} = ${d.gut}, prioridade ${d.priority.level}`],
        ["Prazo", deadline(d.priority.level)],
        ...(t.includeBudget && d.costCents != null ? ([["Custo", fmtMoney(d.costCents)]] as [string, string][]) : []),
        ["Causa", d.cause || "Não determinada nesta vistoria"],
        ...(rec ? ([["Recomendação", rec]] as [string, string][]) : []),
      ];
      const LB = 78;
      const wrapped = data.map(([k, val]) => [k, wrap(font, val, 9.5, w - LB)] as const);
      const nameL = wrap(bold, d.type.name, 11.5, w - 78);
      const h = Math.max(img ? PHT : 0, nameL.length * 15 + 4 + wrapped.reduce((s, [, l]) => s + l.length * 12.8 + 2, 0));
      // ficha inteira na mesma página, a não ser que o texto seja maior que uma página
      if (y - h - 14 < BOTTOM && h < PH - 2 * M - 80) newPage();
      const top = y + 8;
      page.drawLine({ start: { x: M, y: top + 4 }, end: { x: PW - M, y: top + 4 }, color: col(lv.color), thickness: 2 });
      if (img) {
        const c = cropOf((d.geometry?.points ?? []) as [number, number][], v.widthPx, v.heightPx);
        const k = PWD / c.w;
        const by = top - 4 - PHT;
        const ih = v.heightPx * k;
        const ix = M - c.x * k;
        const iy = by + PHT - (v.heightPx * k - c.y * k);
        const bottom = iy + 0 * ih;
        page.pushOperators(pushGraphicsState(), rectangle(M, by, PWD, PHT), clip(), endPath());
        page.drawImage(img, { x: ix, y: bottom, width: v.widthPx * k, height: ih });
        const p = (d.geometry?.points ?? []) as [number, number][];
        const c0 = col(d.type.color);
        if (d.type.geometry === "ponto" || p.length < 2) {
          if (p[0]) page.drawCircle({ x: ix + p[0][0] * k, y: bottom + ih - p[0][1] * k, size: 6, borderColor: c0, borderWidth: 2 });
        } else {
          const path = `M ${p.map(([a, b]) => `${a * k} ${b * k}`).join(" L ")}${d.type.geometry === "area" ? " Z" : ""}`;
          page.drawSvgPath(path, { x: ix, y: bottom + ih, borderColor: rgb(1, 1, 1), borderWidth: 3 });
          page.drawSvgPath(path, { x: ix, y: bottom + ih, borderColor: c0, borderWidth: 1.4 });
        }
        page.pushOperators(popGraphicsState());
      }
      y = top - 14;
      const startPage = page;
      const startY = y;
      const tag = tags.get(d.id) ?? d.type.code;
      page.drawText(tag, { x: PW - M - bold.widthOfTextAtSize(tag, 10), y, size: 10, font: bold, color: INK });
      for (const l of nameL) {
        page.drawText(l, { x, y, size: 11.5, font: bold, color: INK });
        y -= 15;
      }
      y -= 3;
      for (const [k, ls] of wrapped) {
        ensure(13);
        page.drawText(k, { x, y, size: 9, font, color: MUTED });
        for (const l of ls) {
          ensure(13);
          page.drawText(l, { x: x + LB, y, size: 9.5, font, color: INK });
          y -= 12.8;
        }
        y -= 2;
      }
      if (img && page === startPage) y = Math.min(y, startY - PHT + 2);
      y -= 24;
    }
  }

  /* ───────────── Plano de ação ───────────── */
  if (plan.length) {
    heading("plano");
    for (const l of LEVELS) {
      const rs = plan.filter((r) => r.level === l.level);
      if (!rs.length) continue;
      sub(`Prioridade ${l.level}: ${deadline(l.level)}`);
      table(
        [{ h: "O que fazer", w: CW - 230 }, { h: "Quantidade", w: 90 }, { h: "Danos", w: 140 }],
        rs.map((r) => [{ txt: r.action, bold: true, dot: l.color }, { txt: [r.areaM2 > 0 && fmtArea(r.areaM2), r.lengthM > 0 && fmtLength(r.lengthM)].filter(Boolean).join(" · ") || `${r.count} un.` }, { txt: r.tags.join(", ") }]),
      );
    }
  }

  /* ───────────── Custos ───────────── */
  if (sections.some((s) => s.id === "custos")) {
    heading("custos");
    table(
      [{ h: "Tratamento", w: CW - 250 }, { h: "Quantidade", w: 75 }, { h: "Unitário", w: 85, right: true }, { h: "Total", w: 90, right: true }],
      dx.byType.map((r) => [
        { txt: [r.type.name, r.price.treatment].filter(Boolean).join(": "), dot: r.type.color },
        { txt: r.price.unit === "un" ? `${r.count} un.` : r.price.unit === "m2" ? fmtArea(r.qty) : fmtLength(r.qty) },
        { txt: `${fmtMoney(r.price.priceCents)}/${unitLabels[r.price.unit]}` },
        { txt: fmtMoney(r.cents), bold: true },
      ]),
    );
    ensure(30);
    page.drawText("Total estimado", { x: M, y, size: 11, font: bold, color: INK });
    const tot = fmtMoney(dx.kpis.totalCents);
    page.drawText(tot, { x: PW - M - 6 - bold.widthOfTextAtSize(tot, 13), y, size: 13, font: bold, color: INK });
    y -= 22;
    para(`Valores da tabela do escritório, sujeitos a confirmação em projeto. Não incluem andaimes, canteiro, BDI, impostos nem serviços não visíveis na inspeção.${dx.kpis.missing ? ` ${dx.kpis.missing} dano(s) em vistas sem escala não entram no total.` : ""}`, { size: 9, color: MUTED });
  }

  if (t.maintenance) {
    heading("manutencao");
    paras(t.maintenance);
  }
  for (const s of sections.filter((x) => x.body)) {
    heading(s.id);
    paras(s.body!);
  }
  if (t.conclusion) {
    heading("conclusao");
    if (state) para(`Estado geral de conservação: ${state.name}.`, { f: bold });
    paras(t.conclusion);
  }
  if (t.limitations) {
    heading("ressalvas");
    paras(t.limitations);
  }

  /* ───────────── Responsabilidade técnica ───────────── */
  if (y - 300 < BOTTOM) heading("responsavel", true);
  else heading("responsavel");
  rows([
    [t.signerRole, t.signerName],
    ["Registro profissional", t.signerRegistry],
    ["ART/RRT", t.artRrt],
    ["Empresa", officeName],
    ["CNPJ ou CPF", office?.document],
    ["Registro no CREA ou CAU", office?.registry],
    ["Contato", office?.contact],
  ]);
  if (t.team) {
    sub("Equipe técnica");
    list(lines(t.team));
  }
  if (t.revisions) {
    sub("Histórico de revisões");
    list(lines(t.revisions));
  }
  ensure(120);
  y -= 6;
  flow(`${site.city ? `${site.city}, ` : ""}${issued}.`);
  y -= 46;
  page.drawLine({ start: { x: M, y }, end: { x: M + 260, y }, color: INK, thickness: 0.7 });
  y -= 14;
  flow(t.signerName, { f: bold, size: 10.5, w: 320 });
  flow([t.signerRole, t.signerRegistry].filter(Boolean).join(" · "), { size: 9.5, color: MUTED, w: 320 });

  /* ───────────── Índice ───────────── */
  let iy2 = PH - M - 34;
  index.drawText("Índice", { x: M, y: iy2, size: 20, font: bold, color: INK });
  iy2 -= 34;
  for (const s of sections) {
    const pn = String(pageOf.get(s.id) ?? "");
    index.drawText(`${s.n}.`, { x: M, y: iy2, size: 11, font: bold, color: ACCENT_TEXT });
    index.drawText(fit(font, s.title, 11, CW - 80), { x: M + 28, y: iy2, size: 11, font, color: INK });
    index.drawText(pn, { x: PW - M - font.widthOfTextAtSize(pn, 11), y: iy2, size: 11, font, color: INK });
    index.drawLine({ start: { x: M, y: iy2 - 9 }, end: { x: PW - M, y: iy2 - 9 }, color: LINE, thickness: 0.5 });
    iy2 -= 27;
  }

  /* ── cabeçalho e rodapé em todas as páginas, menos na capa ── */
  const all = pdf.getPages();
  all.forEach((p, i) => {
    if (i === 0) return;
    p.drawText(fit(bold, officeName, 8, CW / 2 - 10), { x: M, y: PH - 34, size: 8, font: bold, color: INK });
    const right = fit(font, [t.title, number].filter(Boolean).join(" · "), 8, CW / 2);
    p.drawText(right, { x: PW - M - font.widthOfTextAtSize(right, 8), y: PH - 34, size: 8, font, color: MUTED });
    p.drawLine({ start: { x: M, y: PH - 42 }, end: { x: PW - M, y: PH - 42 }, color: LINE, thickness: 0.5 });
    p.drawLine({ start: { x: M, y: M - 6 }, end: { x: PW - M, y: M - 6 }, color: LINE, thickness: 0.5 });
    p.drawText(fit(font, [site.name, issued].join(" · "), 8, CW - 90), { x: M, y: M - 18, size: 8, font, color: MUTED });
    const pn = `Página ${i + 1} de ${all.length}`;
    p.drawText(pn, { x: PW - M - font.widthOfTextAtSize(pn, 8), y: M - 18, size: 8, font, color: MUTED });
  });

  return pdf.save();
}
