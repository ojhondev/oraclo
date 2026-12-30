import type { schema } from "@/lib/db";
import type { Price } from "@/lib/pricing";
import { geometryKinds } from "@/lib/labels";
import { PageBody, PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { PriceRow } from "./price-row";

/** Só apresentação; os dados vêm de page.tsx. */
export function LibraryView({ types, prices, canEdit }: { types: (typeof schema.damageTypes.$inferSelect)[]; prices: Record<string, Price>; canEdit: boolean }) {
  const categories = [...new Set(types.map((x) => x.category))];
  return (
    <>
      <PageHeader
        title="Danos e preços"
        description="Cada tipo de dano tem um tratamento e um preço por unidade, e daí sai o orçamento automático. Os valores marcados como sugeridos são só um ponto de partida: ajuste para a sua realidade."
      />
      <PageBody className="gap-4 lg:columns-2 2xl:columns-3">
        {categories.map((cat) => (
          <section key={cat} className="mb-4 break-inside-avoid rounded-3xl border bg-card">
            <h2 className="px-5 pt-5 pb-2 text-[21px] font-semibold tracking-[-0.03em]">{cat}</h2>
            <ul className="divide-y">
              {types
                .filter((x) => x.category === cat)
                .map((x) => (
                  <li key={x.id} className="flex items-start gap-3 px-5 py-4">
                    <span
                      className="mt-0.5 size-6 shrink-0 rounded-md"
                      style={{ background: x.geometry === "linha" ? `linear-gradient(transparent 45%, ${x.color} 45% 60%, transparent 60%)` : x.color }}
                      aria-hidden
                    />
                    <div className="grid min-w-0 flex-1 gap-0.5">
                      <span className="flex flex-wrap items-center gap-2 text-[16px] font-semibold tracking-[-0.02em]">
                        {x.name}
                        <code className="rounded bg-muted px-1.5 text-[12.5px] font-normal text-muted-foreground">{x.code}</code>
                      </span>
                      {x.description && <span className="text-[14.5px] text-muted-foreground">{x.description}</span>}
                      <PriceRow typeId={x.id} price={prices[x.id]!} canEdit={canEdit} />
                    </div>
                    <Badge variant="outline" className="shrink-0">{geometryKinds[x.geometry]}</Badge>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </PageBody>
    </>
  );
}
