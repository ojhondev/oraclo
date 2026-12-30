import Link from "next/link";
import { Building2, Layers } from "lucide-react";
import type { listAllMaps } from "@/lib/overview";
import { fmtMmPerPixel } from "@/lib/geometry";
import { vistaKinds } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { EmptyState, PageBody, PageHeader } from "@/components/page-header";

/** Todas as vistas em escala da organização. Só apresentação; a consulta fica em page.tsx. */
export function MapsView({ rows }: { rows: Awaited<ReturnType<typeof listAllMaps>> }) {
  return (
    <>
      <PageHeader title="Mapas de danos" description="Todas as vistas em escala dos seus projetos, com os danos apontados. Abra uma para marcar danos ou baixar a prancha em PDF e DXF." />
      <PageBody>
        {rows.length === 0 ? (
          <EmptyState icon={Layers} title="Nenhum mapa de danos ainda">
            Abra um projeto e crie uma vista: foto da fachada retificada, planta ou imagem em escala.
            <div className="mt-4">
              <Button asChild>
                <Link href="/">
                  <Building2 /> Escolher um projeto
                </Link>
              </Button>
            </div>
          </EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {rows.map((m) => (
              <li key={m.id} className="min-w-0">
                <Link href={`/bens/${m.siteId}/ortofotos/${m.id}`} className="group block overflow-hidden rounded-3xl border bg-card transition-colors hover:border-foreground">
                  <div className="relative aspect-[4/3] bg-canvas">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt="" loading="lazy" className="size-full object-contain" />
                    <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-[13px] font-semibold text-[#142127]">
                      {m.damageCount} {m.damageCount === 1 ? "dano" : "danos"}
                    </span>
                  </div>
                  <div className="grid gap-1 p-4">
                    <span className="truncate text-[17px] leading-tight font-semibold tracking-[-0.025em]">{m.name}</span>
                    <span className="truncate text-[14.5px] text-muted-foreground">
                      {m.siteName}
                      {m.elementName && ` · ${m.elementName}`}
                    </span>
                    <span className="text-[14px] text-muted-foreground">
                      {vistaKinds[m.kind]} · {m.mmPerPixel ? fmtMmPerPixel(m.mmPerPixel) : "sem escala"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}
