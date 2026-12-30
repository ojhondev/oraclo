import { beforeEach, describe, expect, it, vi } from "vitest";
import { strToU8, zipSync } from "fflate";
import { importVista } from "@/app/(app)/bens/importar/actions";
import { countDamages, readPackage } from "@/lib/campo/format";

const ORG = "11111111-1111-4111-8111-111111111111";
const SITE = "22222222-2222-4222-8222-222222222222";
const VISTA = "33333333-3333-4333-8333-333333333333";
const PRB = "44444444-4444-4444-8444-444444444444";
const FIS = "55555555-5555-4555-8555-555555555555";

const state = vi.hoisted(() => ({ taken: [] as { siteId: string }[], batch: [] as { table: unknown; values: unknown }[] }));

vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/lib/auth", () => ({ editors: ["admin", "tecnico"], requireUser: async () => ({ id: "u", orgId: ORG }) }));
vi.mock("@/lib/sites", () => ({ getSite: async () => ({}) }));
vi.mock("@/lib/storage", () => ({ isStorageUrl: (u: string) => u.startsWith("https://arquivos.teste/") }));
vi.mock("@/lib/orthophotos", () => ({
  loadDamageTypes: async () => [
    { id: PRB, code: "PRB", geometry: "area" },
    { id: FIS, code: "FIS", geometry: "linha" },
  ],
}));
vi.mock("@/lib/db", async () => {
  const schema = await import("@/lib/db/schema");
  const db = {
    select: () => ({
      from: (t: unknown) => {
        const rows = t === schema.orthophotos ? state.taken : [{ id: "camp" }];
        const q = { where: () => q, orderBy: () => q, limit: async () => rows };
        return q;
      },
    }),
    insert: (table: unknown) => ({ values: (values: unknown) => ({ table, values }) }),
    batch: async (qs: typeof state.batch) => void (state.batch = qs),
  };
  return { db, schema };
});

const square: [number, number][] = [[0, 0], [100, 0], [100, 100], [0, 100]];
const damage = (over: object) => ({ code: "PRB", points: square, confidence: 0.8, detector: "cv-2:reboco", status: "aceito" as const, source: "ia_deteccao" as const, ...over });
const vista = (damages: ReturnType<typeof damage>[], over = {}) => ({
  id: VISTA,
  name: "Fachada",
  capturedAt: Date.UTC(2026, 11, 27, 1, 30), // 26/12 às 22h30 em São Paulo
  url: `https://arquivos.teste/orgs/${ORG}/sites/${SITE}/vistas/a.jpg`,
  pathname: `orgs/${ORG}/sites/${SITE}/vistas/a.jpg`,
  width: 1000,
  height: 800,
  mmPerPixel: 10,
  sourceUrl: null,
  rectification: null,
  damages,
  ...over,
});

describe("importação do arquivo de campo", () => {
  beforeEach(() => {
    state.taken = [];
    state.batch = [];
  });

  it("confirmado vira dano medido; sem revisão vira sugestão; descartado vira exemplo negativo", async () => {
    const res = await importVista(SITE, vista([damage({}), damage({ source: "ia_contorno", detector: "slimsam-77" }), damage({ status: "sugerido" }), damage({ status: "recusado" }), damage({ code: "XXX" }), damage({ code: "FIS", points: [[1, 1]] })]));
    expect(res).toEqual({ skipped: 2 });
    const [photo, damages, suggestions] = state.batch.map((q) => q.values) as [Record<string, unknown>, Record<string, unknown>[], Record<string, unknown>[]];
    expect(photo).toMatchObject({ id: VISTA, siteId: SITE, campaignId: "camp", kind: "imagem", mmPerPixel: 10 });
    expect(damages).toHaveLength(2);
    expect(damages[0]).toMatchObject({ typeId: PRB, source: "ia_deteccao", aiDetector: "cv-2" });
    expect(damages[0]!.areaM2).toBeCloseTo(1); // 100×100 px a 10 mm/px
    expect(damages[1]).toMatchObject({ source: "ia_contorno", aiDetector: null });
    expect(suggestions.map((s) => s.status)).toEqual([undefined, "rejeitada"]);
  });

  it("vista já importada não entra de novo; id usado em outro projeto ganha um novo e estável", async () => {
    state.taken = [{ siteId: SITE }];
    expect(await importVista(SITE, vista([damage({})]))).toEqual({ skipped: 0 });
    expect(state.batch).toEqual([]);
    state.taken = [{ siteId: "outro" }];
    const ids: unknown[] = [];
    for (let i = 0; i < 2; i++) {
      await importVista(SITE, vista([]));
      ids.push((state.batch[0]!.values as { id: string }).id);
    }
    expect(ids[0]).not.toBe(VISTA);
    expect(ids[0]).toBe(ids[1]);
    expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("recusa imagem fora da pasta do projeto", async () => {
    expect(await importVista(SITE, vista([], { url: "https://arquivos.teste/orgs/outra/x.jpg" }))).toEqual({ error: "Arquivo inválido." });
    expect(await importVista(SITE, vista([], { url: "https://malicioso.com/x.jpg" }))).toEqual({ error: "Arquivo inválido." });
  });
});

describe("leitura do pacote", () => {
  const manifest = { format: "archray-campo", version: 1, project: { vistas: [{ damages: [{ status: "aceito" }, { status: "sugerido" }], files: { photo: "fotos/a.jpg", rectified: null } }] } };
  const pack = (m: object, extra = {}) => new Blob([zipSync({ "manifest.json": strToU8(JSON.stringify(m)), ...extra }) as BlobPart]);

  it("abre um pacote bom e conta os danos", async () => {
    const p = await readPackage(pack(manifest, { "fotos/a.jpg": new Uint8Array([1, 2, 3]) }));
    expect(p.file("fotos/a.jpg").size).toBe(3);
    expect(countDamages(p.manifest.project.vistas)).toEqual({ aceito: 1, sugerido: 1, recusado: 0 });
  });

  it("explica o que há de errado", async () => {
    await expect(readPackage(new Blob(["não é zip"]))).rejects.toThrow("não é um arquivo do HubScan Campo");
    await expect(readPackage(pack({ ...manifest, version: 9 }))).rejects.toThrow("versão mais nova");
    await expect(readPackage(pack(manifest))).rejects.toThrow("falta fotos/a.jpg");
  });
});
