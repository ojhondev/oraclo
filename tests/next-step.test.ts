import { describe, expect, it } from "vitest";
import { canModel, journey, MIN_PHOTOS_3D, NO_3D_FLAG, type JourneyInput } from "@/lib/next-step";

const base: JourneyInput = { captures: [], models: 0, vistas: 0, damages: 0, missingCosts: 0, laudo: false, drawings: 0, nextInspection: null };
const video = { mode: "video", fileCount: 40 };
const poucasFotos = { mode: "fotos", fileCount: 3 };
const st = (r: ReturnType<typeof journey>, id: string) => r.steps.find((s) => s.id === id)!;

describe("jornada do projeto", () => {
  it("mostra sempre as 8 etapas, na ordem do trabalho", () => {
    expect(journey(base).steps.map((s) => s.id)).toEqual(["levantamento", "modelo3d", "vista", "danos", "orcamento", "laudo", "desenho", "revistoria"]);
    expect(journey(base).current).toBe("levantamento");
  });

  it("com vídeo, o próximo passo é o modelo 3D; com o modelo, a vista", () => {
    expect(journey({ ...base, captures: [video] }).current).toBe("modelo3d");
    expect(journey({ ...base, captures: [video], models: 1 }).current).toBe("vista");
  });

  it("só fotos de frente: 3D fica visível, acinzentado e com aviso, e a jornada segue para a vista", () => {
    const r = journey({ ...base, captures: [poucasFotos] });
    expect(st(r, "modelo3d")).toMatchObject({ status: "indisponivel", flag: NO_3D_FLAG });
    expect(r.current).toBe("vista");
    expect(canModel({ mode: "fotos", fileCount: MIN_PHOTOS_3D })).toBe(true);
  });

  it("danos sem custo seguram o orçamento; depois vem o laudo, o desenho e a nova vistoria", () => {
    const v = { ...base, captures: [poucasFotos], vistas: 1, damages: 4 };
    expect(journey({ ...v, missingCosts: 2 }).current).toBe("orcamento");
    expect(journey(v).current).toBe("laudo");
    expect(journey({ ...v, laudo: true }).current).toBe("desenho");
    expect(journey({ ...v, laudo: true, drawings: 1 }).current).toBe("revistoria");
    const fim = journey({ ...v, laudo: true, drawings: 1, nextInspection: "2027-06-01" });
    expect(fim.current).toBe("revistoria");
    expect(fim.done).toBe(7); // 3D indisponível não conta como feito
  });

  it("quem já tem a imagem pronta não precisa capturar nem gerar 3D", () => {
    const r = journey({ ...base, vistas: 2 });
    expect(st(r, "levantamento").status).toBe("feito");
    expect(r.current).toBe("danos");
  });
});

describe("próxima vistoria", () => {
  it("soma meses respeitando o fim do mês", async () => {
    const { addMonthsISO } = await import("@/lib/next-step");
    expect(addMonthsISO("2026-12-08", 6)).toBe("2027-06-08");
    expect(addMonthsISO("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonthsISO("2026-12-31", 12)).toBe("2027-12-31");
  });
  it("diz se está atrasada, perto ou marcada", async () => {
    const { inspectionState } = await import("@/lib/next-step");
    expect(inspectionState(null, "2026-12-08").kind).toBe("nenhuma");
    expect(inspectionState("2026-12-01", "2026-12-08")).toEqual({ kind: "atrasada", days: -7 });
    expect(inspectionState("2026-12-20", "2026-12-08").kind).toBe("perto");
    expect(inspectionState("2027-06-08", "2026-12-08").kind).toBe("marcada");
  });
});
