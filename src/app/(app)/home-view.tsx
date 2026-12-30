import { DemoLauncher } from "@/components/demo-tour";
import { HomeSearch, type HomeMap, type HomeSite } from "./home-search";

/** Tela inicial: achar um projeto ou começar um novo. Só apresentação; os dados vêm de page.tsx. */
export function HomeView({ orgName, sites, maps, canEdit, autoFocus }: { orgName: string; sites: HomeSite[]; maps: HomeMap[]; canEdit: boolean; autoFocus: boolean }) {
  return (
    <div className="px-4 pt-7 pb-16 sm:px-8 sm:pt-12 lg:px-10">
      <HomeSearch orgName={orgName} sites={sites} maps={maps} canEdit={canEdit} autoFocus={autoFocus} />
      {canEdit && (
        <div className="mt-8">
          <DemoLauncher />
        </div>
      )}
    </div>
  );
}
