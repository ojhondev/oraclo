import Link from "next/link";
import { ArrowRight, Box, Orbit, Video } from "lucide-react";
import type { listAllModels } from "@/lib/overview";
import { fmtBytes, fmtDate } from "@/lib/format";
import type { ModelScale } from "@/lib/model-formats";
import { BetaBadge } from "@/components/beta-badge";
import { Button } from "@/components/ui/button";
import { EmptyState, PageBody, PageHeader } from "@/components/page-header";

/** Modelos e nuvens da organização (beta). Só apresentação; a consulta fica em page.tsx. */
export function ModelsView({ rows }: { rows: Awaited<ReturnType<typeof listAllModels>> }) {
  return (
    <>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-3">
            Modelo 3D <BetaBadge className="h-7 px-3 font-sans text-[14px] tracking-normal" />
          </span>
        }
        description="Módulo em teste. Abra um modelo ou uma nuvem de pontos, confira a escala e tire vistas das paredes para o mapa de danos."
      />
      <PageBody>
        {rows.length === 0 ? (
          <EmptyState icon={Box} title="Nenhum modelo 3D ainda">
            Filme uma fachada, ou abra um projeto e importe na aba Modelo 3D um arquivo do Scaniverse, do Polycam ou de outro programa.
            <div className="mt-4">
              <Button asChild>
                <Link href="/capturar">
                  <Video /> Filmar uma fachada
                </Link>
              </Button>
            </div>
          </EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {rows.map((m) => {
              const scale = (m.meta as { scale?: ModelScale } | null)?.scale;
              const cloud = ["las", "laz", "ply", "xyz", "pts"].includes(m.format.toLowerCase());
              return (
                <li key={m.id} className="min-w-0">
                  <Link href={`/bens/${m.siteId}/modelos/${m.id}`} className="group flex h-full items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground">
                    <span className={`grid size-14 shrink-0 place-items-center rounded-xl ${cloud ? "bg-peri" : "bg-lilac"}`}>{cloud ? <Orbit className="size-6" /> : <Box className="size-6" />}</span>
                    <span className="grid min-w-0 flex-1 gap-1">
                      <span className="truncate text-[17px] leading-tight font-semibold tracking-[-0.025em]">{m.name}</span>
                      <span className="truncate text-[14.5px] text-muted-foreground">{m.siteName}</span>
                      <span className="text-[14px] text-muted-foreground">
                        {m.format.toUpperCase()} · {fmtBytes(m.bytes)} · {scale ? "escala calibrada" : "sem calibração"} · {fmtDate(m.createdAt)}
                      </span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </PageBody>
    </>
  );
}
