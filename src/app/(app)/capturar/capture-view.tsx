import Link from "next/link";
import { ArrowRight, Plus, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageBody, PageHeader } from "@/components/page-header";
import { quickCapture } from "../bens/[id]/capturas/actions";

/** Escolher o projeto e filmar. Só apresentação; a consulta fica em page.tsx. */
export function CaptureView({ sites }: { sites: { id: string; name: string; city: string | null }[] }) {
  const novo = (variant: "outline" | "brand") => (
    <Button variant={variant} size={variant === "brand" ? "lg" : "default"} asChild>
      <Link href="/bens/novo">
        <Plus /> Novo projeto
      </Link>
    </Button>
  );
  return (
    <>
      <PageHeader title="Qual fachada vamos filmar?" description="Toque no projeto e a câmera abre. O HubScan cria a vistoria do dia e gera o modelo 3D com a nuvem de pontos." actions={sites.length > 0 && novo("outline")} />
      <PageBody>
        {sites.length === 0 ? (
          <EmptyState icon={Video} title="Nenhum projeto ainda">
            Crie o primeiro projeto para começar a capturar.
            <div className="mt-4">{novo("brand")}</div>
          </EmptyState>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {sites.map((s) => (
              <li key={s.id} className="min-w-0">
                <form action={quickCapture.bind(null, s.id)}>
                  <button type="submit" className="group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-colors hover:border-foreground sm:p-5">
                    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Video className="size-6" />
                    </span>
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <span className="truncate text-[18px] leading-tight font-semibold tracking-[-0.025em]">{s.name}</span>
                      <span className="truncate text-[15px] text-muted-foreground">{s.city ?? "Filmar a fachada"}</span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </>
  );
}
