import { Link2Off } from "lucide-react";
import { BrandLogo } from "@/components/brand";

/** Link inexistente, desativado, trocado ou fora do prazo. Não diz qual dos casos é. */
export function ReportUnavailable() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-16 text-foreground">
      <div className="max-w-md">
        <span className="grid size-12 place-items-center rounded-xl border bg-card text-brand">
          <Link2Off className="size-5" />
        </span>
        <h1 className="h-display mt-6 text-[30px] leading-[1.15] sm:text-[36px]">Este laudo não está mais disponível</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">O link pode ter vencido ou sido trocado. Peça um link novo a quem enviou o laudo para você.</p>
        <BrandLogo className="mt-14 h-4 w-auto" />
      </div>
    </main>
  );
}
