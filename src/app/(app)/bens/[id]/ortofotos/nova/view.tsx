import Link from "next/link";
import { Map as MapIcon, ScanLine, Image as ImageIcon } from "lucide-react";
import { PageBody, PageHeader } from "@/components/page-header";
import { cn } from "@/lib/utils";
import { UploadForm } from "./upload-form";
import { Rectifier, type RectifierDemo } from "./rectifier";

export const TIPOS = [
  { id: "fachada", label: "Foto da fachada", hint: "Uma foto comum vira imagem reta e em escala: 4 cantos e 2 medidas.", icon: ScanLine, tint: "border bg-background text-brand" },
  { id: "planta", label: "Planta baixa", hint: "Planta, corte ou elevação em imagem. A escala sai de uma cota.", icon: MapIcon, tint: "border bg-background text-brand" },
  { id: "imagem", label: "Imagem em escala", hint: "Ortofoto pronta de drone, fotogrametria ou laser.", icon: ImageIcon, tint: "border bg-background text-brand" },
] as const;
type Opt = { id: string; name: string };

/** Nova vista: de onde a imagem vem e, abaixo, o formulário daquele tipo. */
export function NovaVistaView({ site, orgId, tipo, vistoria, elements, campaigns, defaultCampaignId, demo }: {
  site: Opt;
  orgId: string;
  tipo: (typeof TIPOS)[number]["id"];
  vistoria: string | null;
  elements: Opt[];
  campaigns: Opt[];
  defaultCampaignId: string | null;
  demo?: RectifierDemo;
}) {
  const qs = vistoria ? `&vistoria=${vistoria}` : "";
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Projetos" }, { href: `/bens/${site.id}`, label: site.name }, { label: "Nova vista" }]}
        title="Nova vista"
        description="A imagem em escala do imóvel onde você aponta os danos. Escolha de onde ela vem."
      />
      <PageBody>
        <div className="mb-8 grid grid-cols-3 gap-2 md:mb-10 md:gap-3">
          {TIPOS.map((t) => (
            <Link
              key={t.id}
              aria-current={t.id === tipo ? "true" : undefined}
              href={`/bens/${site.id}/ortofotos/nova?tipo=${t.id}${qs}`}
              className={cn(
                "flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center transition-colors md:flex-row md:items-start md:gap-4 md:p-5 md:text-left",
                t.id === tipo ? "border-primary-line bg-primary-soft" : "hover:border-primary-line",
              )}
            >
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-md", t.tint)}>
                <t.icon className="size-5" />
              </span>
              <span>
                <span className="block text-[14px] leading-tight font-semibold md:text-[15px]">{t.label}</span>
                <span className="mt-0.5 hidden text-[14px] leading-snug text-muted-foreground md:block">{t.hint}</span>
              </span>
            </Link>
          ))}
        </div>
        {tipo === "fachada" ? (
          <Rectifier
            siteId={site.id}
            orgId={orgId}
            elements={elements}
            campaigns={campaigns}
            defaultCampaignId={defaultCampaignId}
            demo={demo}
          />
        ) : (
          <UploadForm
            key={tipo}
            kind={tipo}
            siteId={site.id}
            orgId={orgId}
            elements={elements}
            campaigns={campaigns}
            defaultCampaignId={defaultCampaignId}
          />
        )}
      </PageBody>
    </>
  );
}
