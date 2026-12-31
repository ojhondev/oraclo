import "server-only";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { fetchImage, slug } from "@/lib/exports/common";
import { buildLaudo, type LaudoInput } from "@/lib/exports/laudo";

/** Monta o PDF do laudo com a marca do escritório. Usado na área logada e no link do cliente. */
export async function laudoPdf({ site, dx, author, text }: Pick<LaudoInput, "site" | "dx" | "author" | "text">) {
  const images = new Map<string, Uint8Array>();
  await Promise.all(
    dx.vistas.map(async (v) => {
      try {
        images.set(v.id, await fetchImage(v.url));
      } catch {
        // sem imagem: a vista sai só com a legenda
      }
    }),
  );
  const { organizations: o } = schema;
  const [org] = await db
    .select({ name: o.name, legalName: o.legalName, document: o.document, registry: o.registry, contact: o.contact, logoUrl: o.logoUrl })
    .from(o)
    .where(eq(o.id, site.orgId))
    .limit(1);
  let logo: Uint8Array | null = null;
  if (org?.logoUrl) {
    try {
      logo = await fetchImage(org.logoUrl);
    } catch {
      logo = null;
    }
  }
  const office = org && (org.logoUrl || org.legalName || org.document || org.registry || org.contact) ? { ...org, logo } : undefined;
  const bytes = await buildLaudo({ site, dx, author, orgName: org?.name ?? "", office, images, text });
  const name = `${slug(`laudo-${site.name}${dx.campaign ? `-${dx.campaign.name}` : ""}`) || "laudo"}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}"`, "Cache-Control": "no-store" },
  });
}
