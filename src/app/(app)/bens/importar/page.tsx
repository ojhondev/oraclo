import type { Metadata } from "next";
import { editors, requireUser } from "@/lib/auth";
import { listSites } from "@/lib/sites";
import { PageBody, PageHeader } from "@/components/page-header";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "Abrir arquivo .archray" };

export default async function ImportPage() {
  const user = await requireUser(editors);
  const sites = (await listSites(user.orgId)).map((s) => ({ id: s.id, name: s.name }));
  return (
    <>
      <PageHeader eyebrow="Projetos" title="Abrir arquivo .archray" description="Traz para a plataforma o levantamento feito no ArchRay Campo: fotos, vistas em escala e danos." />
      <PageBody>
        <ImportForm sites={sites} />
      </PageBody>
    </>
  );
}
