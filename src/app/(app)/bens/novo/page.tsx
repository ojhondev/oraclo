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
      <PageHeader eyebrow="Projetos" title="Novo projeto" description="A edificação, obra ou instalação a levantar — reforma, retrofit, indústria ou patrimônio." />
      <PageBody>
        <p className="mb-6 text-[14px] text-muted-foreground">
          Fez o levantamento no notebook?{" "}
          <Link href="/bens/importar" className="text-brand hover:underline">
            Abrir arquivo .archray
          </Link>
        </p>
        <SiteForm action={createSite} cancelHref="/" />
      </PageBody>
    </>
  );
}
