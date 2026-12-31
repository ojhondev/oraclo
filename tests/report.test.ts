import { describe, expect, it, vi } from "vitest";
import { DEFAULT_SHARE, pinOf } from "@/lib/report";
import * as previa from "@/app/previa/dados";

vi.mock("server-only", () => ({}));

describe("laudo interativo", () => {
  it("nasce com os preços ocultos", () => expect(DEFAULT_SHARE.showPrices).toBe(false));

  it("sem preços, nenhum valor vai para o navegador do cliente", () => {
    const r = previa.relatorio(false);
    expect(r.budget).toBeNull();
    expect(r.kpis.totalCents).toBeNull();
    expect(r.damages.every((d) => d.costCents === null)).toBe(true);
    expect(r.priorities.every((p) => p.cents === null)).toBe(true);
    const json = JSON.stringify(r);
    expect(json).not.toMatch(/R\$|priceCents|orçamento é estimativo/i);
  });

  it("com preços, o total bate com a soma dos danos", () => {
    const r = previa.relatorio(true);
    const soma = r.damages.reduce((s, d) => s + (d.costCents ?? 0), 0);
    expect(r.kpis.totalCents).toBe(soma);
    expect(r.budget!.reduce((s, b) => s + b.cents, 0)).toBe(soma);
  });

  it("não expõe dados internos da equipe nem da IA por dano", () => {
    const json = JSON.stringify(previa.relatorio(true));
    for (const k of ["aiConfidence", "reviewedBy", "createdBy", "notes", "storageKey", "orgId", previa.user.email]) expect(json).not.toContain(k);
    expect(previa.relatorio(false).ai).toContain("inteligência artificial");
  });

  it("o antes e depois aponta o que surgiu, cresceu e sumiu", () => {
    const c = previa.relatorio(false).compare!;
    expect(c.counts).toMatchObject({ novo: 1, cresceu: 1, sumiu: 1 });
  });

  it("leva o dano da vista para o lugar certo no modelo", () => {
    const v = { heightPx: 1000, mmPerPixel: 10, plane: { origin: [2, 0, 1], normal: [0, -1, 0], up: [0, 0, 1] } };
    const at = pinOf(v, [[300, 400]], 1)!;
    [5, 0, 7].forEach((n, i) => expect(at[i]).toBeCloseTo(n));
    expect(pinOf({ ...v, plane: null }, [[0, 0]], 1)).toBeNull();
  });

  it("as opções desligadas tiram o conteúdo, não só escondem", () => {
    expect(previa.relatorio(false).models[0]!.pins.length).toBeGreaterThan(0);
    const r = previa.relatorio(false, { show3d: false, showCompare: false, showPdf: false });
    expect(r.models).toEqual([]);
    expect(r.compare).toBeNull();
    expect(r.pdf).toBe(false);
  });
});
