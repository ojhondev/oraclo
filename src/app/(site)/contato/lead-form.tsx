"use client";

import { useActionState } from "react";
import { Check, Loader2 } from "lucide-react";
import { externalProps, whatsappUrl } from "@/lib/site/whatsapp";
import { requestDiagnosis, type LeadState } from "./actions";

const GOALS = [
  ["restauro", "Arquitetura e restauro"],
  ["estrutural", "Patologia e engenharia estrutural"],
  ["inspecao", "Inspeção predial"],
  ["retrofit", "Retrofit ou reforma"],
  ["patrimonio", "Monitoramento de patrimônio"],
  ["pericia", "Perícia, seguro ou vistoria cautelar"],
  ["outro", "Outro"],
] as const;

const input = "h-12 w-full rounded-[10px] border border-(--hub-line) bg-white px-3.5 text-[16px] outline-none placeholder:text-(--hub-mute) focus:border-(--hub-ink) focus:ring-1 focus:ring-(--hub-ink)";

function Field({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid gap-2">
      <span className="text-[14.5px] font-semibold">
        {label} {optional && <span className="font-normal text-(--hub-mute)">(opcional)</span>}
      </span>
      {children}
    </label>
  );
}

export function LeadForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(requestDiagnosis, null);

  if (state && "ok" in state) {
    return (
      <div role="status" className="self-start rounded-[20px] bg-white p-8 sm:p-12">
        <span className="grid size-12 place-items-center rounded-full bg-(--hub-ink) text-white">
          <Check className="size-6" />
        </span>
        <p className="hub-serif mt-6 text-[40px] leading-none">Pedido recebido</p>
        <p className="mt-4 text-[17px] leading-7">Vamos ler e responder no e-mail que você informou.</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5 self-start rounded-[20px] bg-white p-6 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nome">
          <input name="name" required autoComplete="name" className={input} />
        </Field>
        <Field label="E-mail">
          <input name="email" type="email" required autoComplete="email" className={input} />
        </Field>
        <Field label="Telefone ou WhatsApp" optional>
          <input name="phone" type="tel" autoComplete="tel" className={input} />
        </Field>
        <Field label="Cidade e estado" optional>
          <input name="city" autoComplete="address-level2" className={input} />
        </Field>
      </div>
      <Field label="Escritório ou instituição" optional>
        <input name="company" autoComplete="organization" className={input} />
      </Field>
      <Field label="Área de atuação">
        <select name="goal" defaultValue="restauro" className={input}>
          {GOALS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Como você faz o mapa de danos hoje?" optional>
        <textarea name="message" rows={4} placeholder="Ferramentas, tipo de imóvel, quantos laudos por mês" className={`${input} h-auto py-3 leading-6`} />
      </Field>
      {/* armadilha para robôs: escondida de pessoas e leitores de tela */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state && "error" in state && (
        <p role="alert" className="rounded-[10px] bg-(--hub-peach) px-4 py-3 text-[15px] font-semibold">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="hub-btn mt-1 w-full">
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Enviando" : "Pedir acesso"}
      </button>
      <p className="text-[14px] leading-6 text-(--hub-mute)">
        Usamos estes dados só para responder ao seu pedido. Prefere conversar?{" "}
        <a href={whatsappUrl()} {...externalProps(whatsappUrl())} className="font-semibold text-(--hub-ink) underline underline-offset-4">
          Chame no WhatsApp
        </a>
      </p>
    </form>
  );
}
