import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { getCaptureDetail } from "@/lib/captures";
import { fmtBytes, fmtDate } from "@/lib/format";
import { CaptureWorkspace } from "./workspace";
import { CaptureResults } from "./results";

type Loaded = Awaited<ReturnType<typeof getCaptureDetail>>;
type Detail = Omit<Loaded, "job" | "report"> & { job: Loaded["job"] | null; report: Loaded["report"] | null };

/** Uma captura de campo: gravar, acompanhar o envio e gerar o modelo 3D. */
export function CaptureDetailView({ site, orgId, capture, campaign, elementName, files, results, job, report, imported, autoRecord, canCapture, canEdit }: Detail & {
  site: { id: string; name: string };
  orgId: string;
  imported?: boolean;
  autoRecord: boolean;
  canCapture: boolean;
  canEdit: boolean;
}) {
  const video = capture.mode === "video";
  return (
    <div className="px-4 pt-5 pb-16 sm:px-8 sm:pt-8 lg:px-12">
      <header className="mb-6 grid gap-2">
        <nav aria-label="Caminho" className="flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">
          <Link href="/" className="rounded hover:text-foreground hover:underline hover:underline-offset-4">Projetos</Link>
          <span aria-hidden>›</span>
          <Link href={`/bens/${site.id}`} className="rounded hover:text-foreground hover:underline hover:underline-offset-4">{site.name}</Link>
          <span aria-hidden>›</span>
          <span aria-current="page" className="font-semibold text-foreground">Captura</span>
        </nav>
        <h1 className="h-display text-[28px] lg:text-[32px]">{elementName ?? (capture.mode === "laser" ? "Modelo 3D" : video ? "Captura em vídeo" : "Fotos de campo")}</h1>
        <p className="text-[14px] text-muted-foreground">
          {campaign.name} · {fmtDate(campaign.date)} ·{" "}
          {capture.mode === "laser"
            ? "modelo 3D importado (laser, drone ou outro software)"
            : imported
              ? `fotos enviadas do computador · ${capture.fileCount} fotos · ${fmtBytes(capture.totalBytes)}`
              : `${capture.device ?? "Celular"} · ${capture.fileCount} ${video ? "quadros" : "fotos"} · ${fmtBytes(capture.totalBytes)}`}
        </p>
      </header>
      {capture.mode === "laser" ? (
        <CaptureResults siteId={site.id} orgId={orgId} captureId={capture.id} results={results} canEdit={canEdit} />
      ) : (
        <CaptureWorkspace
          siteId={site.id}
          orgId={orgId}
          capture={capture}
          files={files.map((f) => ({ id: f.id, url: f.url, sharpness: f.sharpness, pass: f.pass, width: f.width, height: f.height, bytes: f.bytes }))}
          job={job}
          report={report}
          results={results}
          autoRecord={autoRecord}
          canCapture={canCapture}
          canEdit={canEdit}
        />
      )}
    </div>
  );
}
