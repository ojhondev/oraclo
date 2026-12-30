import type { Metadata } from "next";
import { HubShell } from "@/components/hub/shell";

/** Metadados do site público. */
export const metadata: Metadata = {
  title: { default: "HubScan", template: "%s | HubScan" },
  applicationName: "HubScan",
  appleWebApp: { capable: true, title: "HubScan", statusBarStyle: "default" },
  openGraph: { type: "website", siteName: "HubScan", locale: "pt_BR", images: ["/hub/ouro-preto.webp"] },
};

/** Site público do HubScan. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <HubShell>{children}</HubShell>;
}
