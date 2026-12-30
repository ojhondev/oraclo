import { Geist_Mono, Host_Grotesk, Newsreader } from "next/font/google";
import { cn } from "@/lib/utils";
import "@/components/site/site.css";
import "./hub.css";
import { HubFooter } from "./footer";
import { HubHeader } from "./header";
import { ACCESS, AUDIENCE_CARDS, AUDIENCE_ITEMS, LEARN_ITEMS, LOGIN, PLATFORM_CARD, PLATFORM_COLS } from "@/lib/hub/nav";

// fontes livres: serifada editorial nas manchetes, grotesca na interface, mono nos rótulos
const sans = Host_Grotesk({ variable: "--font-hub-sans", subsets: ["latin"], display: "swap" });
const serif = Newsreader({ variable: "--font-hub-serif", subsets: ["latin"], axes: ["opsz"], style: ["normal"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-hub-mono", subsets: ["latin"], display: "swap" });

/** Invólucro do site público do HubScan: fontes, cores, aviso, cabeçalho e rodapé. Só tema claro. */
export function HubShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("site-theme hub flex min-h-svh flex-col [color-scheme:light]", sans.variable, serif.variable, mono.variable)}>
      <a href="#conteudo" className="hub-btn hub-btn-sm fixed top-3 left-3 z-[60] -translate-y-20 focus:translate-y-0">
        Pular para o conteúdo
      </a>
      <HubHeader data={{ access: ACCESS, login: LOGIN, audiences: AUDIENCE_ITEMS, audienceCards: AUDIENCE_CARDS, cols: PLATFORM_COLS, card: PLATFORM_CARD, learn: LEARN_ITEMS }} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <HubFooter />
    </div>
  );
}
