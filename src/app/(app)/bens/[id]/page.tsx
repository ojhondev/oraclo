import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getSite, getSiteDetail } from "@/lib/sites";
import { loadDiagnosis } from "@/lib/diagnosis";
import { listSiteDrawings } from "@/lib/cad/queries";
import { getLaudoDraft, lastDraftTexts } from "@/lib/laudo-draft";
import { getShare } from "@/lib/report-share";
import { laudoDefaults, resolveLaudo } from "@/lib/laudo-text";
import { db, schema } from "@/lib/db";
import { and, eq, inArray } from "drizzle-orm";
import { parseTab } from "./project-ui";
import { ProjectView } from "./project-view";

export async function generateMetadata({ params }: PageProps<"/bens/[id]">): Promise<Metadata> {
  const { id } = await params;
  const user = await requireUser();
  const site = await getSite(user.orgId, id);
  return { title: site.name };
}

export default async function SitePage({ params, searchParams }: PageProps<"/bens/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const vistoria = typeof sp.vistoria === "string" ? sp.vistoria : null;
  const tab = parseTab(sp.aba);
  const user = await requireUser();
  const [{ site, elements, campaigns, outputs }, dx] = await Promise.all([
    getSiteDetail(user.orgId, id),
    loadDiagnosis(user.orgId, id, vistoria),
  ]);
  // só a aba Laudo precisa do rascunho e do registro profissional de quem emite
  const laudo =
    tab === "laudo"
      ? await (async () => {
          const [draft, me, previous] = await Promise.all([
            getLaudoDraft(site.id, dx.campaign?.id ?? null),
            db.select({ professionalId: schema.users.professionalId }).from(schema.users).where(eq(schema.users.id, user.id)).then((r) => r[0]),
            lastDraftTexts(user.orgId, site.id),
          ]);
          const base = { author: { name: user.name, professionalId: me?.professionalId ?? null }, summaryFacts: { ...dx.kpis, vistas: dx.vistas.length } };
          return { defaults: laudoDefaults(base), initial: resolveLaudo(draft, base), previous };
        })()
      : null;
  const clouds = outputs.filter((o) => o.kind === "nuvem");
  // nuvens que o motor já está otimizando (para a aba mostrar o andamento)
  const optimizing =
    tab === "nuvem" && clouds.length
      ? new Set(
          (
            await db
              .select({ outputId: schema.processingJobs.outputId })
              .from(schema.processingJobs)
              .where(and(inArray(schema.processingJobs.outputId, clouds.map((c) => c.id)), inArray(schema.processingJobs.status, ["na_fila", "rodando"])))
          ).map((j) => j.outputId),
        )
      : new Set<string | null>();
  const vistoriaId = dx.campaign?.id ?? null;
  // jornada: precisa saber se já há laudo começado e desenhos técnicos (RayCAD) do projeto
  const [siteDrawings, laudoDraft, share] = await Promise.all([
    listSiteDrawings(user.orgId, site.id),
    tab === "resumo" ? getLaudoDraft(site.id, vistoriaId) : Promise.resolve(null),
    tab === "laudo" ? getShare(site.id, vistoriaId) : Promise.resolve(null),
  ]);

  return (
    <ProjectView
      user={user}
      tab={tab}
      site={site}
      elements={elements}
      campaigns={campaigns}
      outputs={outputs}
      dx={dx}
      laudo={laudo}
      share={share}
      optimizing={optimizing}
      siteDrawings={siteDrawings}
      hasLaudoDraft={!!laudoDraft}
    />
  );
}
