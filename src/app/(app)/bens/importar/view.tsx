import Link from "next/link";
import { PageBody, PageHeader } from "@/components/page-header";
import { ImportForm, type Pack } from "./import-form";

/** Trazer o levantamento do programa de campo: escolher o arquivo, conferir e importar. */
export function ImportView({ sites, initial }: { sites: { id: string; name: string }[]; initial?: Pack }) {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Projetos" }, { label: "Abrir arquivo de campo" }]}
        title="Abrir arquivo de campo"
        description="Traz para a plataforma o levantamento feito no programa para Windows: fotos, vistas em escala e danos."
      />
      <PageBody>
        <ImportForm sites={sites} initial={initial} />
        <p className="mt-6 text-[15px] text-muted-foreground">
          Ainda não tem o programa?{" "}
          <Link href="/campo" className="font-semibold text-foreground underline underline-offset-4">
            Baixar o programa de campo para Windows
          </Link>
        </p>
      </PageBody>
    </>
  );
}
