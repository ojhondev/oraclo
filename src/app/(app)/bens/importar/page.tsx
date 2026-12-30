import type { Metadata } from "next";
import Link from "next/link";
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
      <PageHeader crumbs={[{ href: "/", label: "Projetos" }, { label: "Abrir arquivo" }]} title="Abrir arquivo .archray" description="Traz para a plataforma o levantamento feito no programa de campo: fotos, vistas em escala e danos." />
      <PageBody>
        <ImportForm sites={sites} />
        <p className="mt-5 text-[14px] text-muted-foreground">
          Ainda não tem o programa?{" "}
          <Link href="/campo" className="font-medium text-foreground underline underline-offset-4">
            Baixar o programa de campo para Windows
          </Link>
        </p>
      </PageBody>
    </>
  );
}
