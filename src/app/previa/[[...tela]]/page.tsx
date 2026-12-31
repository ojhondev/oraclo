import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-nav";
import { HelpCenter } from "@/components/help";
import { PageBody, PageHeader } from "@/components/page-header";
import { UpdatesBanner } from "@/components/updates-banner";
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
import { createSite, deleteSite, updateSite } from "../../(app)/bens/actions";
import { LessonView } from "../../(app)/academy/[aula]/view";
import { GlossaryList } from "../../(app)/academy/glossario/glossary-list";
import { CaptureDetailView } from "../../(app)/bens/[id]/capturas/[cid]/view";
import { NovaVistaView, TIPOS } from "../../(app)/bens/[id]/ortofotos/nova/view";
import { ImportView } from "../../(app)/bens/importar/view";
import { LabView } from "../../(app)/lab/cadastro/view";
import { CadastroEditor } from "../../(app)/lab/cadastro/[oid]/editor";
import { InviteExpired, InviteWelcome, InviteWrongAccount } from "../../convite/[token]/view";
import ForgotPage from "../../esqueci-senha/page";
import { ResetExpired, ResetPassword } from "../../redefinir-senha/[token]/view";
import { DEMO } from "@/lib/demo";
import { GLOSSARY, LESSONS, findLesson } from "@/lib/academy";
import { ConfirmButton } from "@/components/confirm-button";
import { CameraExemplo, DemonstracaoExemplo, DesenhoExemplo, ImportarComArquivo, ModeloExemplo, PranchasExemplo, RelatorioExemplo, TourExemplo } from "../telas-cliente";
import * as d from "../dados";
import { ReportUnavailable } from "@/components/report/unavailable";
import { NoServer } from "../sem-servidor";

export const metadata: Metadata = { title: "Prévia", robots: { index: false } };

/**
 * Prévia das telas logadas com dados fictícios. Só existe em desenvolvimento.
 * /previa, /previa/bens/novo, /previa/projeto?aba=…, /previa/projeto-vazio, /previa/bens/exemplo/ortofotos/fachada, /previa/comparar, /previa/desenho…
 * Fase 2: /previa/nova-vista?tipo=…&foto=1, /previa/importar?arquivo=1, /previa/editar, /previa/captura?estado=inicial|gravado|gerando|pronto|falhou|laser|laser-vazio,
 * /previa/camera?tipo=video|foto, /previa/bens/exemplo/modelos/fachada?escala=0&pesado=1, /previa/laboratorio, /previa/laboratorio/vista, /previa/aula?id=…, /previa/glossario,
 * /previa/relatorio?precos=1&estado=vencido, /previa/projeto?aba=laudo&link=1, /previa/convite?estado=…, /previa/redefinir?estado=…, /previa/esqueci, /previa/pranchas, /previa/tour, /previa/demonstracao?missao=0…
 * ?vazio=1 mostra a tela sem dados, ?menu=0 a barra recolhida, ?aviso=1 a faixa de novidade.
 */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ tela?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const tela = ((await params).tela ?? []).join("/");
  const sp = await searchParams;
  const vazio = sp.vazio === "1";

  if (tela === "desenho") {
    return (
      <main className="h-dvh overflow-hidden bg-background text-foreground">
        <NoServer />
        <DesenhoExemplo id={d.VISTA} />
      </main>
    );
  }

  // telas sem o menu da plataforma
  const convite = { orgName: d.org.name, email: "obra@exemplo.com.br", role: "campo" as const };
  const cheias: Record<string, () => React.ReactNode> = {
    convite: () => (sp.estado === "expirado" ? <InviteExpired /> : sp.estado === "outra-conta" ? <InviteWrongAccount inv={convite} email={d.user.email} token="exemplo" /> : <InviteWelcome inv={convite} token="exemplo" />),
    redefinir: () => (sp.estado === "expirado" ? <ResetExpired /> : <ResetPassword r={d.user} token="exemplo" />),
    esqueci: () => <ForgotPage />,
    // laudo interativo do cliente: ?precos=1 com valores, ?estado=vencido
    relatorio: () => (sp.estado === "vencido" ? <ReportUnavailable /> : <RelatorioExemplo data={d.relatorio(sp.precos === "1")} />),
    camera: () => (
      <main>
        <CameraExemplo tipo={sp.tipo === "foto" ? "foto" : "video"} />
      </main>
    ),
    pranchas: () => (
      <main>
        <PranchasExemplo vazio={vazio} />
      </main>
    ),
  };
  if (cheias[tela])
    return (
      <>
        <NoServer />
        {cheias[tela]()}
      </>
    );

  const site = { id: d.SITE, name: d.sites[0]!.name };
  const telas: Record<string, () => React.ReactNode> = {
    "nova-vista": () => (
      <NovaVistaView
        site={site}
        orgId={d.ORG}
        tipo={TIPOS.find((t) => t.id === sp.tipo)?.id ?? "fachada"}
        vistoria={null}
        {...d.opcoes}
        defaultCampaignId={d.opcoes.campaigns[0]!.id}
        demo={sp.foto === "1" ? { src: DEMO.photo, targets: DEMO.targets, name: DEMO.vistaName, widthM: DEMO.widthM, heightM: DEMO.heightM, credit: DEMO.credit, lineGuide: DEMO.lineGuide, check: DEMO.check } : undefined}
      />
    ),
    importar: () => (sp.arquivo === "1" ? <ImportarComArquivo sites={d.recent.sites} /> : <ImportView sites={d.recent.sites} />),
    editar: () => (
      <>
        <PageHeader
          crumbs={[{ href: "/", label: "Projetos" }, { href: "/previa/projeto", label: site.name }, { label: "Editar" }]}
          title="Editar projeto"
          description="Os dados do imóvel que saem no laudo e na ficha."
          actions={<ConfirmButton action={deleteSite.bind(null, d.SITE)} title="Excluir este projeto?" description="Áreas, vistorias, vistas, fotos, modelos e danos registrados serão apagados. Não dá para desfazer." label="Excluir projeto" />}
        />
        <PageBody>
          <SiteForm action={updateSite.bind(null, d.SITE)} site={d.sites[0]!} cancelHref="/previa/projeto" />
        </PageBody>
      </>
    ),
    captura: () => <CaptureDetailView site={site} orgId={d.ORG} {...d.captura(typeof sp.estado === "string" ? sp.estado : "gerando")} autoRecord={false} canCapture canEdit />,
    "bens/exemplo/modelos/fachada": () => (
      <ModeloExemplo siteId={d.SITE} orgId={d.ORG} layers={[{ id: d.models[0]!.id, name: "Modelo", kind: "malha" }, { id: d.models[1]!.id, name: "Nuvem", kind: "nuvem" }]} elements={d.opcoes.elements.map((e) => ({ value: e.id, label: e.name }))} canEdit semEscala={sp.escala === "0"} pesado={sp.pesado === "1"} />
    ),
    laboratorio: () => <LabView rows={vazio ? [] : d.laboratorio.rows} drawings={vazio ? [] : d.laboratorio.drawings} />,
    "laboratorio/vista": () => {
      const v = d.laboratorio.rows[0]!;
      return <CadastroEditor vista={{ id: v.id, name: v.name, site: v.site, url: v.url, mmPerPixel: v.mm!, width: v.w, height: v.h }} />;
    },
    aula: () => <LessonView lesson={findLesson(String(sp.id ?? "")) ?? LESSONS[0]!} done={false} />,
    glossario: () => (
      <>
        <PageHeader crumbs={[{ href: "/academy", label: "Academy" }, { label: "Glossário" }]} title="Glossário" description="Os termos da plataforma em linguagem simples, com as aulas onde cada um aparece." />
        <PageBody>
          <GlossaryList terms={GLOSSARY} titles={Object.fromEntries(LESSONS.map((l) => [l.id, l.title]))} />
        </PageBody>
      </>
    ),
    tour: () => (
      <>
        <HomeView sites={d.home} maps={d.maps} canEdit autoFocus={false} />
        <TourExemplo />
      </>
    ),
    demonstracao: () => {
      const p = d.project(false);
      return (
        <>
          <ProjectView {...p} tab={parseTab(undefined)} laudo={null} />
          <DemonstracaoExemplo missao={Number(sp.missao) || 0} />
        </>
      );
    },
    "": () => <HomeView sites={vazio ? [] : d.home} maps={vazio ? [] : d.maps} canEdit autoFocus={false} />,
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
      return <ProjectView {...p} tab={tab} laudo={tab === "laudo" ? laudo() : null} share={d.share(sp.link === "1")} />;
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
    // ?dano=1 abre com um dano selecionado (print da Academy); ?ia=1 traz tudo como sugestão (prints do site)
    "bens/exemplo/ortofotos/fachada": () => (
      <DamageMapEditor siteId={d.SITE} siteName={d.sites[0]!.name} ortho={d.vistas[0]!} types={d.types} initialDamages={sp.ia === "1" ? [] : d.damages.filter((x) => x.orthophotoId === d.VISTA)} initialSuggestions={sp.ia === "1" ? d.todasSugestoes : d.suggestions} initialSelected={sp.dano ? d.damages.find((x) => x.orthophotoId === d.VISTA && x.severity === "alta" && x.trend === 4)?.id : null} people={{ [d.user.id]: d.user.name }} canEdit prices={d.prices} />
    ),
    comparar: () => {
      const c = d.comparison();
      return <CompareView siteId={d.SITE} siteName={d.sites[0]!.name} vistas={[c.a, c.b]} types={d.types} canEdit {...c} />;
    },
  };
  const tela_ = telas[tela];
  if (!tela_) notFound();
  return (
    <>
      <NoServer />
      <AppShell user={d.user} recent={d.recent} initialPinned={sp.menu === "1"} banner={sp.aviso === "1" && <UpdatesBanner slug={latestPost.slug} text={latestPost.banner} />}>
        {tela_()}
      </AppShell>
      <HelpCenter />
    </>
  );
}
