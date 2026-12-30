import type { Metadata } from "next";
import { LeadForm } from "./lead-form";

export const metadata: Metadata = {
  title: "Pedir acesso",
  description: "Peça um convite para usar o HubScan no seu escritório ou tire dúvidas com quem usa a plataforma no dia a dia.",
  alternates: { canonical: "/contato" },
};

const NEXT = ["Lemos o seu pedido e respondemos no e-mail informado.", "Combinamos uma conversa para entender o tipo de imóvel que você diagnostica.", "Você recebe o convite e começa por um projeto real."];

/** Pedido de convite: grava na mesma tabela de contatos do site anterior. */
export default function ContatoPage() {
  return (
    <section className="-mt-[14px] bg-(--hub-orange) pt-[14px]">
      <div className="hub-wrap grid gap-12 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-24">
        <div>
          <p className="hub-eyebrow">Pedir acesso</p>
          <h1 className="hub-serif hub-h1 mt-5">Conte o que você diagnostica</h1>
          <p className="mt-6 max-w-[40ch] text-[18px] leading-[1.45] font-medium sm:text-[21px]">Estamos abrindo o HubScan aos poucos, por convite, para acompanhar cada escritório que entra.</p>
          <ol className="mt-12 max-w-[46ch] border-t border-(--hub-ink)">
            {NEXT.map((n, i) => (
              <li key={n} className="grid grid-cols-[44px_1fr] border-b border-(--hub-ink)/35 py-4 text-[16.5px] leading-6 font-semibold">
                <span className="hub-serif text-[26px]">{i + 1}</span>
                {n}
              </li>
            ))}
          </ol>
        </div>
        <LeadForm />
      </div>
    </section>
  );
}
