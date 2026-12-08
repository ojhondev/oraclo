"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { deletePrefix } from "@/lib/storage";
import { z } from "zod";
import { db, schema } from "@/lib/db";
import { editors, requireUser } from "@/lib/auth";
import { getSite } from "@/lib/sites";
import { todayISO } from "@/lib/format";

const { sites, elements, campaigns } = schema;

type State = { error?: string } | null;

// campos opcionais: vazio, "__none" (select sem escolha) ou ausente viram null
const opt = z
  .string()
  .trim()
  .nullish()
  .transform((v) => (!v || v === "__none" ? null : v));

const siteSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do bem."),
  // selects do Radix só enviam valor depois da hidratação — usa o padrão se vier vazio
  kind: z.enum(schema.siteKindEnum.enumValues).catch("outro"),
  protection: z.enum(schema.protectionEnum.enumValues).catch("nenhuma"),
  protectionBody: opt,
  processNumber: opt,
  period: opt,
  address: opt,
  city: opt,
  state: opt,
  description: opt,
});

function parseSite(form: FormData) {
  return siteSchema.safeParse(Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])));
}

export async function createSite(_: State, form: FormData): Promise<State> {
  const user = await requireUser(editors);
  const parsed = parseSite(form);
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const [s] = await db.insert(sites).values({ ...parsed.data, orgId: user.orgId }).returning({ id: sites.id });
  revalidatePath("/");
  redirect(`/bens/${s!.id}`);
}

export async function updateSite(id: string, _: State, form: FormData): Promise<State> {
  const user = await requireUser(editors);
  await getSite(user.orgId, id);
  const parsed = parseSite(form);
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  await db.update(sites).set({ ...parsed.data, updatedAt: new Date() }).where(eq(sites.id, id));
  revalidatePath("/", "layout");
  redirect(`/bens/${id}`);
}

/** Apaga os arquivos do projeto no armazenamento, que tem limite e não acompanha o banco sozinho. */
async function deleteSiteFiles(orgId: string, siteId: string) {
  await deletePrefix(`orgs/${orgId}/sites/${siteId}/`);
}

export async function deleteSite(id: string): Promise<{ error?: string }> {
  const user = await requireUser(["admin"]);
  await getSite(user.orgId, id);
  const [running] = await db
    .select({ id: schema.processingJobs.id })
    .from(schema.processingJobs)
    .innerJoin(schema.captures, eq(schema.captures.id, schema.processingJobs.captureId))
    .innerJoin(campaigns, eq(campaigns.id, schema.captures.campaignId))
    .where(and(eq(campaigns.siteId, id), inArray(schema.processingJobs.status, ["na_fila", "rodando"])))
    .limit(1);
  if (running) return { error: "Este projeto tem um modelo 3D em processamento. Aguarde terminar para excluir." };
  await deleteSiteFiles(user.orgId, id).catch((e) => console.error("Arquivos do projeto não apagados:", e));
  await db.delete(sites).where(eq(sites.id, id));
  revalidatePath("/");
  redirect("/");
}

async function touch(siteId: string) {
  await db.update(sites).set({ updatedAt: new Date() }).where(eq(sites.id, siteId));
  revalidatePath(`/bens/${siteId}`);
  revalidatePath("/");
}

export async function addElement(siteId: string, _: State, form: FormData): Promise<State> {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  const parsed = z
    .object({ name: z.string().trim().min(2, "Dê um nome à área."), kind: z.enum(schema.elementKindEnum.enumValues).catch("fachada") })
    .safeParse({ name: form.get("name"), kind: form.get("kind") });
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  await db.insert(elements).values({ ...parsed.data, siteId });
  await touch(siteId);
  return null;
}

type ElementKind = (typeof schema.elementKindEnum.enumValues)[number];

/** Modelos de áreas para cadastrar de uma vez. */
const AREA_TEMPLATES: Record<string, { name: string; kind: ElementKind }[]> = {
  edificacao: [
    { name: "Fachada frontal", kind: "fachada" },
    { name: "Fachada posterior", kind: "fachada" },
    { name: "Fachadas laterais", kind: "fachada" },
    { name: "Subsolo", kind: "pavimento" },
    { name: "Térreo", kind: "pavimento" },
    { name: "Pavimento tipo", kind: "pavimento" },
    { name: "Cobertura", kind: "cobertura" },
    { name: "Área externa", kind: "terreno" },
  ],
  industria: [
    { name: "Galpão principal", kind: "interior" },
    { name: "Estrutura metálica", kind: "estrutura" },
    { name: "Fachadas", kind: "fachada" },
    { name: "Cobertura / telhado", kind: "cobertura" },
    { name: "Mezanino", kind: "pavimento" },
    { name: "Docas e pátio", kind: "terreno" },
    { name: "Casa de máquinas / utilidades", kind: "interior" },
  ],
  igreja: [
    { name: "Fachada principal", kind: "fachada" },
    { name: "Fachadas laterais", kind: "fachada" },
    { name: "Fachada posterior", kind: "fachada" },
    { name: "Nave", kind: "interior" },
    { name: "Capela-mor", kind: "interior" },
    { name: "Sacristia", kind: "interior" },
    { name: "Coro", kind: "interior" },
    { name: "Torre sineira", kind: "torre" },
    { name: "Cobertura", kind: "cobertura" },
    { name: "Retábulo-mor", kind: "elemento_artistico" },
    { name: "Forro da nave", kind: "elemento_artistico" },
  ],
};

/** Atalho: cria de uma vez as áreas típicas de um tipo de projeto. */
export async function addAreaTemplate(siteId: string, template: string) {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  const tpl = AREA_TEMPLATES[template];
  if (!tpl) throw new Error("Modelo de áreas desconhecido.");
  await db.insert(elements).values(tpl.map((t, i) => ({ ...t, siteId, sortOrder: i })));
  await touch(siteId);
}

export async function deleteElement(siteId: string, elementId: string) {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  await db.delete(elements).where(and(eq(elements.id, elementId), eq(elements.siteId, siteId)));
  await touch(siteId);
}

export async function addCampaign(siteId: string, _: State, form: FormData): Promise<State> {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Dê um nome à vistoria."),
      purpose: z.enum(schema.purposeEnum.enumValues).catch("levantamento"),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida."),
      notes: opt,
    })
    .safeParse({
      name: form.get("name"),
      purpose: form.get("purpose"),
      date: String(form.get("date") || todayISO()),
      notes: String(form.get("notes") ?? ""),
    });
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  await db.insert(campaigns).values({ ...parsed.data, siteId, createdBy: user.id });
  await touch(siteId);
  return null;
}

export async function deleteCampaign(siteId: string, campaignId: string) {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  await db.delete(campaigns).where(and(eq(campaigns.id, campaignId), eq(campaigns.siteId, siteId)));
  await touch(siteId);
}

/** Renomeia o projeto (menu da barra lateral). */
export async function renameSite(id: string, name: string): Promise<{ error?: string }> {
  const user = await requireUser(editors);
  await getSite(user.orgId, id);
  const clean = name.trim().replace(/\s+/g, " ").slice(0, 160);
  if (clean.length < 2) return { error: "Dê um nome com pelo menos 2 letras." };
  await db.update(sites).set({ name: clean, updatedAt: new Date() }).where(eq(sites.id, id));
  revalidatePath("/", "layout");
  return {};
}

/**
 * Duplica o projeto: ficha e áreas. Vistorias, fotos, modelos e mapas ficam só no original
 * (são registros de campo de uma data e ocupam armazenamento).
 */
export async function duplicateSite(id: string): Promise<{ error?: string; id?: string }> {
  const user = await requireUser(editors);
  const site = await getSite(user.orgId, id);
  const [row] = await db.select().from(sites).where(eq(sites.id, site.id)).limit(1);
  if (!row) return { error: "Projeto não encontrado." };
  const { id: _id, createdAt: _c, updatedAt: _u, isDemo: _d, ...rest } = row;
  void [_id, _c, _u, _d];
  const [copy] = await db
    .insert(sites)
    .values({ ...rest, name: `${row.name} (cópia)`.slice(0, 160), isDemo: false })
    .returning({ id: sites.id });
  const areas = await db.select().from(elements).where(eq(elements.siteId, id));
  if (areas.length) await db.insert(elements).values(areas.map((a) => ({ siteId: copy!.id, name: a.name, kind: a.kind, sortOrder: a.sortOrder })));
  revalidatePath("/", "layout");
  return { id: copy!.id };
}

/**
 * Próxima vistoria do projeto (etapa final da jornada). Data explícita, ou periodicidade em meses a
 * partir de hoje; "limpar" desmarca.
 */
export async function setNextInspection(siteId: string, _: State, form: FormData): Promise<State> {
  const user = await requireUser(editors);
  await getSite(user.orgId, siteId);
  const { addMonthsISO } = await import("@/lib/next-step");
  const clear = form.get("clear") === "1";
  const months = Number(form.get("months")) || null;
  const raw = String(form.get("date") ?? "").trim();
  // o botão de periodicidade clicado vale mais que a data que já estava no campo
  const date = clear ? null : months ? addMonthsISO(todayISO(), months) : /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
  if (!clear && !date) return { error: "Escolha uma data ou uma periodicidade." };
  await db
    .update(sites)
    .set({ nextInspectionAt: date, inspectionIntervalMonths: clear ? null : months, updatedAt: new Date() })
    .where(and(eq(sites.id, siteId), eq(sites.orgId, user.orgId)));
  revalidatePath(`/bens/${siteId}`);
  revalidatePath("/bens");
  return null;
}
