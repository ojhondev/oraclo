import Link from "next/link";
import { FlaskConical, PenTool, Plus, ScanSearch } from "lucide-react";
import { createBlankDrawing, createDrawingFromVista } from "@/app/(editor)/editor/actions";
import { EmptyState, PageBody, PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

type Row = { id: string; name: string; url: string; mm: number | null; w: number; h: number; site: string; fromCloud: string | null };
type Drawing = { id: string; name: string; vista: string | null; updatedAt: Date };

const fmtDate = (d: Date) => d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const meters = (px: number, mm: number | null) => ((px * (mm ?? 0)) / 1000).toFixed(1).replace(".", ",");

/** Laboratório: desenhos já começados e as vistas em escala que podem virar desenho. */
export function LabView({ rows, drawings }: { rows: Row[]; drawings: Drawing[] }) {
  return (
    <>
      <PageHeader
        eyebrow="Laboratório · experimental"
        title="Levantamento cadastral"
        description="Escolha uma vista em escala e desenhe por cima dela. Prefira as geradas da nuvem de pontos: elas mostram a fachada exatamente de frente, sem a distorção de molduras e recuos."
        actions={
          <form action={createBlankDrawing}>
            <Button type="submit" size="lg" variant="outline">
              <Plus /> Desenho em branco
            </Button>
          </form>
        }
      />
      <PageBody>
        <section className="mb-12">
          <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.03em]">Seus desenhos</h2>
          {drawings.length === 0 ? (
            <p className="rounded-2xl bg-sand px-5 py-4 text-[15px]">Nenhum desenho ainda. Comece por uma vista abaixo (a foto entra como fundo, em escala) ou em branco.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {drawings.map((d) => (
                <li key={d.id}>
                  <Link href={`/editor/${d.id}`} className="flex h-full items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lilac">
                      <PenTool className="size-5" />
                    </span>
                    <span className="grid min-w-0">
                      <span className="truncate text-[17px] font-semibold tracking-[-0.025em]">{d.name}</span>
                      <span className="truncate text-[14px] text-muted-foreground">
                        {d.vista ? `Sobre ${d.vista} · ` : ""}editado {fmtDate(d.updatedAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.03em]">Vistas em escala</h2>
          {rows.length === 0 ? (
            <EmptyState icon={FlaskConical} title="Nenhuma vista em escala">
              Crie uma vista calibrada num projeto (fachada retificada ou gerada da nuvem) para testar aqui.
            </EmptyState>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {rows.map((r) => (
                <li key={r.id} className="overflow-hidden rounded-2xl border bg-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.url} alt="" className="aspect-[4/3] w-full bg-canvas object-cover" loading="lazy" />
                  <div className="grid gap-4 p-5">
                    <div className="grid">
                      <span className="truncate text-[17px] font-semibold tracking-[-0.025em]">{r.name}</span>
                      <span className="text-[14.5px] text-muted-foreground">
                        {r.site} · {meters(r.w, r.mm)} × {meters(r.h, r.mm)} m{r.fromCloud ? " · da nuvem de pontos" : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <form action={createDrawingFromVista.bind(null, r.id)} className="flex-1">
                        <Button type="submit" className="w-full">
                          <PenTool /> Novo desenho
                        </Button>
                      </form>
                      <Button variant="outline" asChild>
                        <Link href={`/lab/cadastro/${r.id}`} title="Detecção automática (experimental)">
                          <ScanSearch /> Detectar
                        </Link>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </PageBody>
    </>
  );
}
