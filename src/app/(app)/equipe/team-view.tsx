import type { SessionUser } from "@/lib/auth";
import { daysUntil } from "@/lib/format";
import { PageBody, PageHeader } from "@/components/page-header";
import { InviteForm, InviteRow, MemberRow } from "./team";
import { TrainingConsent } from "./training-consent";
import { OfficeForm, type Office } from "./office-form";

/** Só apresentação; os dados vêm de page.tsx. */
export function TeamView({ me, isAdmin, members, invites, org, emailOn }: {
  me: SessionUser;
  isAdmin: boolean;
  members: React.ComponentProps<typeof MemberRow>["member"][];
  invites: { id: string; email: string; role: SessionUser["role"]; expiresAt: Date }[];
  org?: Office & { consent: boolean; at: Date | null };
  /** O envio de e-mail está configurado? Sem ele, o convite sai como link para copiar. */
  emailOn: boolean;
}) {
  return (
    <>
      <PageHeader eyebrow={me.orgName} title="Equipe" description="Quem acessa os projetos, capturas e modelos desta organização." />
      <PageBody className="gap-4 xl:columns-2 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {isAdmin && (
          <section className="grid gap-3 rounded-3xl border bg-card p-5 sm:p-7">
            <div>
              <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Convidar pessoa</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
                A pessoa recebe um link para criar a senha e entra direto nesta organização.
                {!emailOn && " O envio de e-mail ainda não está configurado: o link aparece aqui para você copiar e mandar (WhatsApp, por exemplo)."}
              </p>
            </div>
            <InviteForm />
            <dl className="grid gap-x-5 gap-y-1.5 text-[14px] text-muted-foreground sm:grid-cols-2">
              <div><dt className="inline font-medium text-foreground">Administrador</dt>: tudo, inclusive equipe e excluir projetos.</div>
              <div><dt className="inline font-medium text-foreground">Técnico</dt>: cadastra, captura, desenha danos e exporta.</div>
              <div><dt className="inline font-medium text-foreground">Equipe de campo</dt>: só faz capturas (fotos e medidas).</div>
              <div><dt className="inline font-medium text-foreground">Leitor</dt>: só visualiza e baixa.</div>
            </dl>
          </section>
        )}

        <section className="overflow-hidden rounded-3xl border bg-card">
          <h2 className="border-b px-5 py-5 text-[20px] font-semibold tracking-[-0.03em] sm:px-7">Membros ({members.filter((m) => m.active).length})</h2>
          <ul className="divide-y">
            {members.map((m) => (
              <MemberRow key={m.id} member={m} isMe={m.id === me.id} canManage={isAdmin} />
            ))}
          </ul>
        </section>

        {org && (
          <OfficeForm
            orgId={me.orgId}
            canManage={isAdmin}
            office={{ name: org.name, legalName: org.legalName, document: org.document, registry: org.registry, contact: org.contact, logoUrl: org.logoUrl }}
          />
        )}

        <TrainingConsent
          consent={org?.consent ?? false}
          since={org?.at ? org.at.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : null}
          canManage={isAdmin}
        />

        {isAdmin && invites.length > 0 && (
          <section className="overflow-hidden rounded-3xl border bg-card">
            <h2 className="border-b px-5 py-5 text-[20px] font-semibold tracking-[-0.03em] sm:px-7">Convites pendentes ({invites.length})</h2>
            <ul className="divide-y">
              {invites.map((i) => (
                <InviteRow key={i.id} invite={{ id: i.id, email: i.email, role: i.role, daysLeft: daysUntil(i.expiresAt) }} />
              ))}
            </ul>
          </section>
        )}
      </PageBody>
    </>
  );
}
