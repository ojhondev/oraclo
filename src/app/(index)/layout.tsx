import type { Metadata } from "next";
import { HubShell } from "@/components/hub/shell";

/** Metadados do HubScan; o app logado ainda usa os do layout raiz (ArchRay) até ser refeito. */
export const metadata: Metadata = {
  title: { default: "Guias e novidades", template: "%s | HubScan" },
  applicationName: "HubScan",
  appleWebApp: { capable: true, title: "HubScan", statusBarStyle: "default" },
  openGraph: { type: "website", siteName: "HubScan", locale: "pt_BR", images: ["/hub/ouro-preto.webp"] },
};

/** Guias e novidades, dentro do site público. */
export default function IndexLayout({ children }: LayoutProps<"/">) {
  return <HubShell>{children}</HubShell>;
}
