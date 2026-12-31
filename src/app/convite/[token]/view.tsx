import Link from "next/link";
import { Button } from "@/components/ui/button";
import { roles } from "@/lib/labels";
import { logoutToInvite } from "../../login/actions";
import { AuthShell } from "../../login/auth-shell";
import { AcceptInviteForm } from "../../login/account-forms";

type Invite = { orgName: string; email: string; role: keyof typeof roles };

export function InviteExpired() {
  return (
    <AuthShell eyebrow="Convite" title="Este convite não vale mais" description="O link expirou, já foi usado ou foi cancelado. Peça um novo convite ao administrador da equipe." footer={<Link href="/login" className="font-medium text-foreground underline underline-offset-4">Ir para o login</Link>}>
      <p className="text-[14px] text-muted-foreground">Cada convite vale por 7 dias e só pode ser usado uma vez.</p>
    </AuthShell>
  );
}

export function InviteWrongAccount({ inv, email, token }: { inv: Invite; email: string; token: string }) {
  return (
    <AuthShell eyebrow={inv.orgName} title="Você já está conectado" description={`Este convite é para ${inv.email}. Saia da conta atual (${email}) para aceitá-lo.`} footer={<Link href="/" className="font-medium text-foreground underline underline-offset-4">Voltar ao HubScan</Link>}>
      <form action={logoutToInvite.bind(null, token)}>
        <Button type="submit" size="lg" variant="brand" className="w-full">Sair e aceitar o convite</Button>
      </form>
    </AuthShell>
  );
}

export function InviteWelcome({ inv, token }: { inv: Invite; token: string }) {
  return (
    <AuthShell
      eyebrow={`Convite · ${roles[inv.role]}`}
      title={`Entre na equipe ${inv.orgName}`}
      description="Crie sua senha para acessar os projetos, as fotos e os modelos da equipe."
      footer={<>Já tem conta? <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Entrar</Link></>}
    >
      <AcceptInviteForm token={token} email={inv.email} />
    </AuthShell>
  );
}
