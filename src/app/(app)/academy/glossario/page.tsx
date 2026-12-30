import type { Metadata } from "next";
import { GLOSSARY, LESSONS } from "@/lib/academy";
import { PageBody, PageHeader } from "@/components/page-header";
import { GlossaryList } from "./glossary-list";

export const metadata: Metadata = { title: "Glossário · Academy" };

export default function GlossaryPage() {
  const titles = Object.fromEntries(LESSONS.map((l) => [l.id, l.title]));
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/academy", label: "Academy" }, { label: "Glossário" }]}
        title="Glossário"
        description="Os termos da plataforma em linguagem simples, com as aulas onde cada um aparece."
      />
      <PageBody>
        <GlossaryList terms={GLOSSARY} titles={titles} />
      </PageBody>
    </>
  );
}
