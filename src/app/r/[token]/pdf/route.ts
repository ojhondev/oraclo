import { laudoPdf } from "@/lib/laudo-pdf";
import { findShare, loadShared } from "@/lib/report-share";

export const maxDuration = 60;

/** PDF do laudo para quem tem o link do cliente, com as mesmas escolhas do link (preços ocultos não saem). */
export async function GET(_req: Request, ctx: RouteContext<"/r/[token]/pdf">) {
  const { token } = await ctx.params;
  const found = await findShare(token);
  if (!found?.share.showPdf) return new Response("Não encontrado", { status: 404 });
  const shared = await loadShared(found);
  if (!shared) return new Response("Não encontrado", { status: 404 });
  const res = await laudoPdf({ site: found.site, dx: shared.dx, author: shared.author, text: shared.text });
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
