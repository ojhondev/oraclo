import Link from "next/link";
import { Building2, FolderOpen, Video } from "lucide-react";
import { DemoLauncher } from "@/components/demo-tour";
import { HomeSearch, type HomeMap, type HomeSite } from "./home-search";

const START = [
  { href: "/bens/novo", icon: Building2, title: "Novo projeto", body: "Cadastre o imóvel e mande a foto da fachada" },
  { href: "/capturar", icon: Video, title: "Capturar em campo", body: "Filme ou fotografe com o celular" },
  { href: "/bens/importar", icon: FolderOpen, title: "Abrir arquivo de campo", body: "Traga o .hubscan do programa de Windows" },
];

/** Tela inicial: começar algo ou achar um projeto. Só apresentação; os dados vêm de page.tsx. */
export function HomeView({ sites, maps, canEdit, autoFocus, initialQuery = "" }: { sites: HomeSite[]; maps: HomeMap[]; canEdit: boolean; autoFocus: boolean; initialQuery?: string }) {
  return (
    <>
      <h1 className="sr-only">Projetos</h1>
      {canEdit && (
        <section aria-label="Começar" className="paper-grid border-b bg-column px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
          <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {START.map(({ href, icon: Icon, title, body }) => (
              <li key={href} className="grid">
                <Link href={href} className="flex min-h-[104px] flex-col items-start justify-between gap-3 rounded-2xl border bg-background p-4 shadow-(--shadow-soft) transition-colors hover:border-primary-line hover:bg-primary-soft sm:min-h-[124px]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border bg-background text-brand">
                    <Icon className="size-5" />
                  </span>
                  <span className="grid gap-0.5">
                    <span className="text-[14px] leading-5 font-semibold">{title}</span>
                    <span className="text-[13px] leading-[18px] text-muted-foreground max-sm:hidden">{body}</span>
                  </span>
                </Link>
              </li>
            ))}
            <li className="grid">
              <DemoLauncher variant="choice" />
            </li>
          </ul>
        </section>
      )}
      <div className="px-4 pt-8 pb-20 sm:px-8 lg:px-12">
        <HomeSearch sites={sites} maps={maps} canEdit={canEdit} autoFocus={autoFocus} initialQuery={initialQuery} />
      </div>
    </>
  );
}
