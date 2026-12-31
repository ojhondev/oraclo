import type { Metadata } from "next";
import { findShare, loadReport } from "@/lib/report-share";
import { CountView } from "@/components/report/count-view";
import { ReportView } from "@/components/report/report-view";
import { ReportUnavailable } from "@/components/report/unavailable";

export async function generateMetadata({ params }: PageProps<"/r/[token]">): Promise<Metadata> {
  const found = await findShare((await params).token);
  const base: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
  if (!found) return { ...base, title: { absolute: "Laudo indisponível" } };
  const office = found.org.legalName || found.org.name;
  const title = `${found.site.name} · ${office}`;
  const description = `Laudo interativo preparado por ${office}.`;
  return { ...base, title: { absolute: title }, description, openGraph: { title, description, siteName: office, images: [] }, twitter: { card: "summary", title, description, images: [] } };
}

/** Laudo interativo: o cliente do escritório abre pelo link, sem login. */
export default async function SharedReportPage({ params }: PageProps<"/r/[token]">) {
  const { token } = await params;
  const found = await findShare(token);
  const data = found && (await loadReport(found));
  if (!data) return <ReportUnavailable />;
  return (
    <>
      <CountView token={token} />
      <ReportView data={data} pdfHref={`/r/${token}/pdf`} />
    </>
  );
}
