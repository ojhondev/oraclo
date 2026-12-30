"use client";

import { useActionState, useRef, useState } from "react";
import { ImageUp, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { upload } from "@/lib/upload-client";
import { updateOffice } from "./actions";

export type Office = { name: string; legalName: string | null; document: string | null; registry: string | null; contact: string | null; logoUrl: string | null };

/**
 * Marca e dados do escritório no laudo. Quem assina o laudo é o escritório (e o responsável técnico),
 * não o HubScan: com isto preenchido, a capa sai com o logo do escritório e o HubScan vira só
 * "gerado com HubScan" no pé.
 */
export function OfficeForm({ orgId, office, canManage }: { orgId: string; office: Office; canManage: boolean }) {
  const [state, action, pending] = useActionState(updateOffice, null);
  const [logo, setLogo] = useState(office.logoUrl);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setErr(null);
    if (!["image/png", "image/jpeg"].includes(f.type)) return setErr("Use PNG ou JPG.");
    if (f.size > 5 * 1024 * 1024) return setErr("Logo grande demais (até 5 MB).");
    setSending(true);
    try {
      const ext = f.type === "image/png" ? "png" : "jpg";
      const r = await upload(`orgs/${orgId}/marca/logo.${ext}`, f, { contentType: f.type, clientPayload: JSON.stringify({ kind: "logo" }) });
      setLogo(r.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Não foi possível enviar o logo.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="grid gap-4 rounded-3xl border bg-card p-5 sm:p-7">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.03em]">Escritório no laudo</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">
          O laudo sai com a marca e os dados do seu escritório. O HubScan aparece só como &ldquo;gerado com HubScan&rdquo; no pé da capa.
        </p>
      </div>
      <form action={action} className="grid gap-4">
        <input type="hidden" name="logoUrl" value={logo ?? ""} />
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-20 w-44 place-items-center overflow-hidden rounded-lg border bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo ? <img src={logo} alt="Logo do escritório" className="max-h-full max-w-full object-contain" /> : <span className="text-[13px] text-neutral-500">Sem logo</span>}
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => pick(e.target.files?.[0])} />
              <Button type="button" variant="outline" size="sm" onClick={() => file.current?.click()} disabled={sending}>
                {sending ? <Loader2 className="animate-spin" /> : <ImageUp />} {logo ? "Trocar logo" : "Enviar logo"}
              </Button>
              {logo && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setLogo(null)}>
                  <X /> Tirar logo
                </Button>
              )}
            </div>
          )}
        </div>
        {err && <p className="text-[14px] text-destructive">{err}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nome do escritório" name="name" defaultValue={office.name} disabled={!canManage} required />
          <Field label="Razão social" name="legalName" defaultValue={office.legalName} disabled={!canManage} />
          <Field label="CNPJ ou CPF" name="document" defaultValue={office.document} disabled={!canManage} />
          <Field label="Registro da empresa (CREA/CAU)" name="registry" defaultValue={office.registry} disabled={!canManage} />
          <div className="sm:col-span-2">
            <Field label="Contato (telefone, e-mail, site, endereço)" name="contact" defaultValue={office.contact} disabled={!canManage} />
          </div>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending || sending}>
              {pending && <Loader2 className="animate-spin" />} Salvar
            </Button>
            {state?.ok && <span className="text-[14px] text-muted-foreground">{state.ok}</span>}
            {state?.error && <span className="text-[14px] text-destructive">{state.error}</span>}
          </div>
        )}
      </form>
    </section>
  );
}

function Field({ label, name, defaultValue, disabled, required }: { label: string; name: string; defaultValue: string | null; disabled?: boolean; required?: boolean }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={`office-${name}`}>{label}</Label>
      <Input id={`office-${name}`} name={name} defaultValue={defaultValue ?? ""} disabled={disabled} required={required} />
    </div>
  );
}
