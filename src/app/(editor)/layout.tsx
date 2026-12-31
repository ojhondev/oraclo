import { HelpCenter } from "@/components/help";
import { requireUser } from "@/lib/auth";

/**
 * Área do editor (RayCAD, desenho técnico do projeto): tela inteira, sem a barra lateral da plataforma.
 * O editor traz a própria barra de ferramentas.
 */
export default async function EditorLayout({ children }: { children: React.ReactNode }) {
  await requireUser(["admin"]);
  return (
    <>
      <main className="h-dvh overflow-hidden bg-background text-foreground">{children}</main>
      <HelpCenter />
    </>
  );
}
