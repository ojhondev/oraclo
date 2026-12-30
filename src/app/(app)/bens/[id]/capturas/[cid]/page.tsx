import type { Metadata } from "next";
import { capturers, editors, requireUser } from "@/lib/auth";
import { getSite } from "@/lib/sites";
import { getCaptureDetail, IMPORT_DEVICE } from "@/lib/captures";
import { CaptureDetailView } from "./view";

export const metadata: Metadata = { title: "Fotos de campo" };

export default async function CapturePage({ params, searchParams }: PageProps<"/bens/[id]/capturas/[cid]">) {
  const { id, cid } = await params;
  const { gravar } = await searchParams;
  const user = await requireUser();
  const site = await getSite(user.orgId, id);
  const detail = await getCaptureDetail(id, cid);
  return (
    <CaptureDetailView
      site={{ id, name: site.name }}
      orgId={user.orgId}
      {...detail}
      imported={detail.capture.device === IMPORT_DEVICE}
      autoRecord={gravar === "1"}
      canCapture={capturers.includes(user.role)}
      canEdit={editors.includes(user.role)}
    />
  );
}
