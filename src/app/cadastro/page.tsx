import type { Metadata } from "next";
import { whatsappUrl } from "@/lib/site/whatsapp";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { AuthShell } from "../login/auth-shell";

export const metadata: Metadata = { title: "Acesso por convite" };

/** Cadastro fechado: o HubScan é, por enquanto, de uso interno do Estúdio Restaura. */
export default async function SignupPage() {
  if (await getUser()) redirect("/");
  return (
    <AuthShell
      eyebrow="Acesso por convite"
      title="Entrada só por convite"
      description="Por enquanto, novas contas são criadas só com um convite da nossa equipe."
      footer={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
            Entrar
          </Link>
        </>
      }
    >
      <div className="grid gap-3 text-[14px] leading-relaxed">
        <p className="text-muted-foreground">Recebeu um convite? Abra o link que chegou por e-mail ou WhatsApp para criar a sua senha.</p>
        <p className="text-muted-foreground">Quer um diagnóstico do seu imóvel? Fale com um arquiteto do Estúdio Restaura.</p>
        <Link href={whatsappUrl("pt")} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-11 lg:h-9 items-center justify-center rounded-md bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-hover">
          Orçamento no WhatsApp
        </Link>
      </div>
    </AuthShell>
  );
}
