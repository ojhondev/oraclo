import type { Metadata } from "next";
import Link from "next/link";
import { editors, requireUser } from "@/lib/auth";
import { PageBody, PageHeader } from "@/components/page-header";
import { createSite } from "../actions";
import { SiteForm } from "../site-form";

export const metadata: Metadata = { title: "Novo projeto" };

export default async function NewSitePage() {
  await requireUser(editors);
  return (
    <>
      <PageHeader title="Novo projeto" crumbs={[{ href: "/", label: "Projetos" }, { label: "Novo projeto" }]} description="Diga qual é o imóvel. Só o nome é obrigatório: o resto você completa quando quiser." />
      <PageBody>
        <SiteForm action={createSite} cancelHref="/" />
        <p className="mt-8 max-w-3xl rounded-2xl bg-sand px-5 py-4 text-[15px]">
          Fez o levantamento no notebook?{" "}
          <Link href="/bens/importar" className="font-semibold underline underline-offset-4">
            Abrir arquivo de campo (.hubscan)
          </Link>
        </p>
      </PageBody>
    </>
  );
}
