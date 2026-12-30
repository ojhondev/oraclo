import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppSidebar, MobileBar, MobileTabBar } from "@/components/app-nav";
import { CadEditor } from "@/components/cad/cad-editor";
import { HelpCenter } from "@/components/help";
import { PageBody, PageHeader } from "@/components/page-header";
import { UpdatesBanner } from "@/components/updates-banner";
import { newDoc } from "@/lib/cad/doc";
import { latestPost } from "@/lib/updates";
import { HomeView } from "../../(app)/home-view";
import { AcademyView } from "../../(app)/academy/academy-view";
import { LibraryView } from "../../(app)/biblioteca/library-view";
import { CaptureView } from "../../(app)/capturar/capture-view";
import { EnviosClient } from "../../(app)/envios/envios-client";
import { TeamView } from "../../(app)/equipe/team-view";
import { MapsView } from "../../(app)/mapas/maps-view";
import { ModelsView } from "../../(app)/modelos/models-view";
import { ProfileView } from "../../(app)/perfil/profile-view";
import { LeadsView } from "../../(app)/solicitacoes/leads-view";
import { CompareView } from "../../(app)/bens/[id]/comparar/compare-view";
import { DamageMapEditor } from "../../(app)/bens/[id]/ortofotos/[oid]/editor";
import { ProjectView } from "../../(app)/bens/[id]/project-view";
import { parseTab } from "../../(app)/bens/[id]/project-ui";
import { SiteForm } from "../../(app)/bens/site-form";
import { createSite } from "../../(app)/bens/actions";
import * as d from "../dados";
import { NoServer } from "../sem-servidor";

export const metadata: Metadata = { title: "Prévia", robots: { index: false } };

/**
 * Prévia das telas logadas com dados fictícios. Só existe em desenvolvimento.
 * /previa, /previa/bens/novo, /previa/projeto?aba=…, /previa/projeto-vazio, /previa/bens/exemplo/ortofotos/fachada, /previa/comparar, /previa/desenho…
 * ?vazio=1 mostra a tela sem dados, ?menu=0 a barra recolhida, ?aviso=1 a faixa de novidade.
 */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ tela?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const tela = ((await params).tela ?? []).join("/");
  const sp = await searchParams;
  const vazio = sp.vazio === "1";

  if (tela === "desenho") {
    const doc = newDoc({ url: "/hub/matriz.webp", w: 13.5, h: 19.5 });
    return (
      <main className="h-dvh overflow-hidden bg-background text-foreground">
        <NoServer />
        <CadEditor drawing={{ id: d.VISTA, name: "Fachada principal", rev: 1, doc }} back={{ href: "/previa/projeto", label: "Igreja de exemplo" }} />
      </main>
    );
  }

  const telas: Record<string, () => React.ReactNode> = {
    "": () => <HomeView orgName={d.user.orgName} sites={vazio ? [] : d.home} maps={vazio ? [] : d.maps} canEdit autoFocus={false} />,
    "bens/novo": () => (
      <>
        <PageHeader title="Novo projeto" crumbs={[{ href: "/", label: "Projetos" }, { label: "Novo projeto" }]} description="Diga qual é o imóvel. Só o nome é obrigatório: o resto você completa quando quiser." />
        <PageBody>
          <SiteForm action={createSite} cancelHref="/" />
        </PageBody>
      </>
    ),
    projeto: () => {
      const { laudo, ...p } = d.project(vazio);
      const tab = parseTab(sp.aba);
      return <ProjectView {...p} tab={tab} laudo={tab === "laudo" ? laudo() : null} />;
    },
    capturar: () => <CaptureView sites={vazio ? [] : d.sites} />,
    mapas: () => <MapsView rows={vazio ? [] : d.maps} />,
    modelos: () => <ModelsView rows={vazio ? [] : d.models} />,
    biblioteca: () => <LibraryView types={d.types} prices={d.prices} canEdit />,
    equipe: () => <TeamView me={d.user} isAdmin members={d.members} invites={d.invites} org={d.org} emailOn={false} />,
    perfil: () => <ProfileView user={d.user} professionalId="CAU A00000-0" />,
    solicitacoes: () => <LeadsView leads={vazio ? [] : d.leads} />,
    academy: () => <AcademyView done={new Set()} />,
    envios: () => (
      <>
        <PageHeader title="Envios" description="Gravou em campo? Aqui ficam as capturas guardadas neste celular. Abra no escritório, com Wi-Fi e carregador, e deixe enviando." />
        <PageBody>
          <EnviosClient />
        </PageBody>
      </>
    ),
    "bens/exemplo/ortofotos/fachada": () => (
      <DamageMapEditor siteId={d.SITE} siteName={d.sites[0]!.name} ortho={d.vistas[0]!} types={d.types} initialDamages={d.damages.filter((x) => x.orthophotoId === d.VISTA)} initialSuggestions={d.suggestions} people={{ [d.user.id]: d.user.name }} canEdit prices={d.prices} />
    ),
    comparar: () => {
      const c = d.comparison();
      return <CompareView siteId={d.SITE} siteName={d.sites[0]!.name} vistas={[c.a, c.b]} types={d.types} canEdit {...c} />;
    },
  };
  const tela_ = telas[tela];
  if (!tela_) notFound();
  return (
    <div className="flex min-h-svh">
      <NoServer />
      <AppSidebar user={d.user} recent={d.recent} initialCollapsed={sp.menu === "0"} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileBar />
        {sp.aviso === "1" && <UpdatesBanner slug={latestPost.slug} text={latestPost.banner} />}
        <main className="flex min-w-0 flex-1 flex-col">{tela_()}</main>
        <MobileTabBar user={d.user} recent={d.recent} />
      </div>
      <HelpCenter />
    </div>
  );
}
