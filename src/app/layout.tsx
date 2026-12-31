import type { Metadata, Viewport } from "next";
import { Geist_Mono, Host_Grotesk, Newsreader } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme";
import "./globals.css";

// as três fontes do site do HubScan: grotesca na interface, serifada nos títulos, mono nos rótulos
const sans = Host_Grotesk({ variable: "--font-sans-ui", subsets: ["latin"], display: "swap" });
const serif = Newsreader({ variable: "--font-serif-ui", subsets: ["latin"], axes: ["opsz"], style: ["normal"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono-ui", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://archray.com.br"),
  title: { default: "HubScan", template: "%s · HubScan" },
  applicationName: "HubScan",
  openGraph: { type: "website", siteName: "HubScan", locale: "pt_BR", images: ["/hub/ouro-preto.webp"] },
  twitter: { card: "summary_large_image" },
  // código do Google Search Console (Configurações → Propriedade → Verificação por tag HTML)
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  description:
    "IA para engenheiros e arquitetos: a foto da fachada vira mapa de danos, orçamento e laudo, com nuvem de pontos e desenho técnico na mesma plataforma.",
  appleWebApp: { capable: true, title: "HubScan", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  // o app desenha até as bordas do aparelho; as barras respeitam as áreas seguras (notch, indicador)
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f191d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">
        <ThemeProvider>
          <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          <Toaster position="bottom-right" mobileOffset={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom))" }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
