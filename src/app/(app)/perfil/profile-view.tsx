import type { SessionUser } from "@/lib/auth";
import { roles } from "@/lib/labels";
import { PageBody, PageHeader } from "@/components/page-header";
import { PasswordForm, ProfileForm } from "./forms";

/** Só apresentação; os dados vêm de page.tsx. */
export function ProfileView({ user, professionalId }: { user: SessionUser; professionalId: string | null }) {
  const stamp = `${user.name}${professionalId ? ` · ${professionalId}` : ""}`;
  return (
    <>
      <PageHeader eyebrow={`${user.orgName} · ${roles[user.role]}`} title="Meu perfil" />
      <PageBody className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="grid content-start gap-5 rounded-3xl border bg-card p-5 sm:p-7">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Dados do responsável técnico</h2>
            <p className="mt-1 text-[14px] text-muted-foreground">Saem no carimbo das pranchas de mapa de danos que você gerar.</p>
          </div>
          <ProfileForm name={user.name} email={user.email} professionalId={professionalId} />
        </section>

        <div className="grid content-start gap-5">
          <section className="grid gap-2 rounded-3xl border bg-card p-5 sm:p-7">
            <p className="label">Prévia no carimbo</p>
            <div className="rounded-md border border-foreground/70 bg-white p-3 text-[#142127] font-[Helvetica,Arial,sans-serif]">
              <p className="text-[9px] font-bold tracking-wide text-[#56636a]">RESPONSÁVEL</p>
              <p className="text-[14px]">{stamp}</p>
            </div>
          </section>
          <section className="grid gap-4 rounded-3xl border bg-card p-5 sm:p-7">
            <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Senha</h2>
            <PasswordForm />
          </section>
        </div>
      </PageBody>
    </>
  );
}
