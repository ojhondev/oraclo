import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ db: {}, schema: {} }));
vi.mock("@/lib/auth", () => ({ getUser: async () => null }));
vi.mock("@/lib/orthophotos", () => ({}));

import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { accentText, actionPlan, cropOf, docSections, inkOn, laudoPending } from "@/lib/laudo-doc";
import { laudoDraftSchema } from "@/lib/laudo-text";
import { buildLaudo } from "@/lib/exports/laudo";
import * as previa from "@/app/previa/dados";

describe("documento do laudo", () => {
  it("cada dano tem um código único no laudo inteiro", () => {
    const tags = previa.relatorio(false).damages.map((d) => d.tag);
    expect(new Set(tags).size).toBe(tags.length);
    expect(tags.some((t) => t.startsWith("V2-"))).toBe(true);
  });

  it("numera em sequência só o que foi preenchido", () => {
    const { text } = previa.laudoExemplo(false);
    const cheio = docSections(text, { views: true, damages: true, budget: false });
    expect(cheio.map((s) => s.n)).toEqual(cheio.map((_, i) => i + 1));
    expect(cheio.map((s) => s.title)).toContain("Orientações para a obra");
    expect(cheio.some((s) => s.id === "custos")).toBe(false);
    const vazio = docSections({ ...text, scope: "", maintenance: "", conclusion: "", limitations: "", extras: [] }, { views: false, damages: false, budget: false });
    expect(vazio.map((s) => s.id)).toEqual(["identificacao", "vistoria", "diagnostico", "responsavel"]);
  });

  it("o plano de ação cobre todos os danos, uma vez cada", () => {
    const r = previa.relatorio(false);
    expect(r.plan.flatMap((p) => p.tags).sort()).toEqual(r.damages.map((d) => d.tag).sort());
    expect(r.plan.map((p) => p.level)).toEqual([...r.plan.map((p) => p.level)].sort());
    expect(actionPlan([{ tag: "A-1", level: 1, name: "Trinca", recommendation: null, areaM2: null, lengthM: 2 }])[0]!.action).toContain("Trinca");
  });

  it("o recorte da foto nunca sai da imagem e contém o dano", () => {
    for (const p of [[[5, 5], [20, 30]], [[990, 700], [999, 749]], [[0, 0], [1000, 750]], [[500, 0], [501, 750]]] as [number, number][][]) {
      const c = cropOf(p, 1000, 750);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(1000.001);
      expect(c.y + c.h).toBeLessThanOrEqual(750.001);
      expect(c.x).toBeLessThanOrEqual(Math.min(...p.map((q) => q[0])));
    }
  });

  it("a cor do escritório nunca deixa o texto ilegível", () => {
    expect(inkOn("#ffff00")).toBe("#000000");
    expect(inkOn("#1f4e5f")).toBe("#ffffff");
    expect(accentText("#ffff00")).toBe("#201515");
    expect(laudoDraftSchema.safeParse({ accent: "red;x:y" }).success).toBe(false);
  });

  it("avisa o que falta antes de entregar", () => {
    const { text } = previa.laudoExemplo(false);
    expect(laudoPending(text, [{ cause: "Chuva", recommendation: "Reparar" }]).map((p) => p.id)).toEqual(["artRrt"]);
    expect(laudoPending(text, [{ cause: null, recommendation: " " }]).map((p) => p.id)).toEqual(["artRrt", "danos-causa", "danos-recomendacao"]);
  });

  it("gera o PDF completo, com fotos dos danos", async () => {
    const e = previa.laudoExemplo(true);
    const images = new Map<string, Uint8Array>();
    for (const v of e.dx.vistas) images.set(v.id, new Uint8Array(await sharp(readFileSync(join("public", v.url))).jpeg({ quality: 82 }).toBuffer()));
    const bytes = await buildLaudo({ site: e.site, dx: e.dx, author: e.author, orgName: "Escritório Exemplo", office: previa.org, images, text: e.text });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThan(8);
    if (process.env.SALVAR_LAUDO) {
      mkdirSync(".cache/laudo", { recursive: true });
      writeFileSync(".cache/laudo/laudo-exemplo.pdf", bytes);
    }
  }, 30_000);
});
