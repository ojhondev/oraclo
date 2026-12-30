"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, SimpleSelect } from "@/components/form";
import { HERITAGE_KINDS, SITE_KIND_OPTIONS, siteKinds, protectionLevels, protectionBodies, states } from "@/lib/labels";
import type { schema } from "@/lib/db";

type Site = typeof schema.sites.$inferSelect;
type Action = (state: { error?: string } | null, form: FormData) => Promise<{ error?: string } | null>;

const toOptions = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

export function SiteForm({ action, site, cancelHref }: { action: Action; site?: Site; cancelHref: string }) {
  const [state, formAction, pending] = useActionState(action, null);
  const [kind, setKind] = useState<string>(site?.kind ?? "comercial");
  // projetos antigos podem ter tipos que não estão mais na lista principal
  const kindOptions = [...SITE_KIND_OPTIONS, ...(site && !SITE_KIND_OPTIONS.includes(site.kind as never) ? [site.kind] : [])].map((k) => ({
    value: k,
    label: siteKinds[k as keyof typeof siteKinds],
  }));
  const heritage = HERITAGE_KINDS.includes(kind);

  return (
    <form action={formAction} className="grid items-start gap-4 xl:grid-cols-2">
      <section className="grid gap-5 rounded-3xl border p-5 sm:grid-cols-2 sm:p-7">
        <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:col-span-2">O imóvel</h2>
        <Field label="Nome do projeto" htmlFor="name" className="sm:col-span-2">
          <Input id="name" name="name" required defaultValue={site?.name} placeholder="Ex.: Retrofit do edifício sede, Galpão logístico 3, Loja Centro" />
        </Field>
        <Field label="Tipo">
          <SimpleSelect name="kind" options={kindOptions} value={kind} onValueChange={setKind} />
        </Field>
        <Field label="Ano / período de construção" htmlFor="period" hint="Opcional.">
          <Input id="period" name="period" defaultValue={site?.period ?? ""} placeholder="Ex.: 1985" />
        </Field>
      </section>

      <section className="grid gap-5 rounded-3xl border p-5 sm:grid-cols-[1fr_1fr_120px] sm:p-7">
        <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:col-span-3">Onde fica</h2>
        <Field label="Endereço" htmlFor="address" className="sm:col-span-3">
          <Input id="address" name="address" defaultValue={site?.address ?? ""} />
        </Field>
        <Field label="Cidade" htmlFor="city" className="sm:col-span-2">
          <Input id="city" name="city" defaultValue={site?.city ?? ""} />
        </Field>
        <Field label="UF">
          <SimpleSelect name="state" options={states} defaultValue={site?.state} allowNone />
        </Field>
      </section>

      {heritage && (
        <section className="grid gap-5 rounded-3xl border p-5 sm:grid-cols-2 sm:p-7">
          <h2 className="text-[20px] font-semibold tracking-[-0.03em] sm:col-span-2">Proteção legal (patrimônio)</h2>
          <Field label="Nível de proteção">
            <SimpleSelect name="protection" options={toOptions(protectionLevels)} defaultValue={site?.protection ?? "nenhuma"} />
          </Field>
          <Field label="Órgão de proteção" htmlFor="protectionBody">
            <Input id="protectionBody" name="protectionBody" list="bodies" defaultValue={site?.protectionBody ?? ""} placeholder="IPHAN, CONDEPHAAT…" />
            <datalist id="bodies">
              {protectionBodies.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </Field>
          <Field label="Nº do processo / inscrição" htmlFor="processNumber" className="sm:col-span-2">
            <Input id="processNumber" name="processNumber" defaultValue={site?.processNumber ?? ""} />
          </Field>
        </section>
      )}

      <Field label="Descrição / observações" htmlFor="description" className="rounded-3xl border p-5 sm:p-7">
        <Textarea id="description" name="description" rows={4} defaultValue={site?.description ?? ""} placeholder="Escopo do levantamento, área aproximada, contatos no local…" />
      </Field>

      {state?.error && <p role="alert" className="text-[15px] font-medium text-destructive xl:col-span-2">{state.error}</p>}
      <div className="flex flex-wrap gap-2 pt-2 xl:col-span-2">
        <Button type="submit" size="lg" variant={site ? "default" : "brand"} disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {site ? "Salvar alterações" : "Criar projeto"}
        </Button>
        <Button variant="ghost" size="lg" asChild>
          <Link href={cancelHref}>Cancelar</Link>
        </Button>
      </div>
    </form>
  );
}
