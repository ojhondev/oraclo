import Link from "next/link";
import { Credito } from "@/components/credito";
import "@/components/credito.css";
import { ACCESS, FOOTER } from "@/lib/hub/nav";
import { IMG } from "@/lib/hub/demo";
import { HubMark } from "./brand";

/** Chamada final e rodapé: fundo escuro com duas fotos inclinadas e um cartão branco com os links. */
export function HubFooter() {
  return (
    <footer className="hub-dark overflow-hidden bg-(--hub-ink) text-white">
      <div className="hub-wrap relative grid items-center gap-12 pt-20 pb-16 lg:min-h-[500px] lg:grid-cols-[1.15fr_1fr] lg:pt-24">
        <div>
          <h2 className="hub-serif hub-h2 max-w-[15ch]">Seu próximo laudo pode começar por uma foto e pela IA</h2>
          <Link href={ACCESS.href} className="hub-btn hub-btn-white mt-9">
            {ACCESS.label}
          </Link>
          <p className="mt-3 text-[14px] font-medium text-white/75">Entrada por convite nesta fase</p>
        </div>
        <div aria-hidden className="relative hidden h-[360px] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.engenheiro} alt="" loading="lazy" className="absolute top-0 left-0 h-[290px] w-[330px] -rotate-[8deg] rounded-[16px] object-cover object-[50%_18%]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG.campanario} alt="" loading="lazy" className="absolute right-[-50px] bottom-[-10px] h-[310px] w-[290px] rotate-[7deg] rounded-[16px] object-cover" />
        </div>
      </div>

      <div className="hub-wrap pb-8">
        <div className="grid gap-12 rounded-[20px] bg-white p-7 text-(--hub-ink) sm:p-10 lg:grid-cols-[1fr_4fr] lg:p-12">
          <Link href="/" aria-label="HubScan, página inicial" className="block w-fit">
            <HubMark className="h-[52px]" />
            <span className="mt-4 block text-[38px] leading-[0.82] font-extrabold tracking-[-0.06em]">
              Hub
              <br />
              Scan
            </span>
          </Link>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {FOOTER.map((g) => (
              <nav key={g.label} aria-label={g.label}>
                <p className="hub-serif text-[19px] tracking-[-0.02em]">{g.label}</p>
                <ul className="mt-4 grid gap-2.5 text-[14.5px] font-semibold">
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link href={it.href} className="hover:underline hover:underline-offset-4">
                        {it.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <p className="border-t border-(--hub-line) pt-6 text-[13.5px] leading-6 text-(--hub-mute) lg:col-span-2">
            O HubScan nasceu dentro do{" "}
            <a href="https://estudiorestaura.com.br" target="_blank" rel="noreferrer" className="font-semibold text-(--hub-ink) underline underline-offset-4">
              Estúdio Restaura
            </a>
            , escritório de arquitetura e restauro. Fotos de igrejas, prédios e pessoas: Pexels, meramente ilustrativas, sem relação com clientes. As telas mostram um projeto de exemplo, com medidas e valores fictícios. Nomes e marcas de programas pertencem aos seus donos e não indicam parceria.
          </p>
        </div>
        <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13.5px] text-white/70">© {new Date().getFullYear()} HubScan</p>
          <Credito site="HubScan" />
        </div>
      </div>
    </footer>
  );
}
