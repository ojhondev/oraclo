import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthShell } from "../../login/auth-shell";
import { ResetForm } from "../../login/account-forms";

export function ResetExpired() {
  return (
    <AuthShell eyebrow="Acesso" title="Este link não vale mais" description="Este link de nova senha expirou ou já foi usado. Links valem por 1 hora." footer={<Link href="/login" className="font-medium text-foreground underline underline-offset-4">Voltar ao login</Link>}>
      <Button asChild size="lg" variant="brand" className="w-full">
        <Link href="/esqueci-senha">Pedir um novo link</Link>
      </Button>
    </AuthShell>
  );
}

export function ResetPassword({ r, token }: { r: { name: string; email: string }; token: string }) {
  return (
    <AuthShell eyebrow={r.email} title={`Nova senha, ${r.name.split(" ")[0]}`} description="Escolha uma senha com pelo menos 8 caracteres." footer={<Link href="/login" className="font-medium text-foreground underline underline-offset-4">Voltar ao login</Link>}>
      <ResetForm token={token} />
    </AuthShell>
  );
}
