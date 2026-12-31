import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme";
import "./globals.css";

// fontes da área logada; o site público liga as dele em components/hub/shell.tsx
const sans = Inter({ variable: "--font-app-sans", subsets: ["latin"], display: "swap" });
const display = Bricolage_Grotesque({ variable: "--font-app-display", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-app-mono", subsets: ["latin"], display: "swap" });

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
    { media: "(prefers-color-scheme: light)", color: "#f8f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#140f0f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${display.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">
        <ThemeProvider>
          <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
          <Toaster position="bottom-right" mobileOffset={{ bottom: "calc(4.75rem + env(safe-area-inset-bottom))" }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
