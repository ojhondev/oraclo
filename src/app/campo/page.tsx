import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { BrandLogo, BrandMark } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { CAMPO_DOWNLOAD, CAMPO_VERSION } from "@/lib/campo/release";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "ArchRay Campo para Windows",
  description: "Programa para usar no notebook em campo, sem internet.",
  robots: { index: false }, // versão de teste
};

const STEPS = [
  { title: "Baixe o instalador", text: "São cerca de 300 MB. Faça isso com internet, antes de ir a campo." },
  { title: "Abra o arquivo baixado", text: "Se o Windows mostrar “O Windows protegeu o computador”, clique em “Mais informações” e depois em “Executar assim mesmo”. O aviso aparece porque o programa ainda não tem assinatura digital." },
  { title: "Use sem internet", text: "Foto, vista em escala e mapa de danos funcionam no próprio notebook. No fim, use “Salvar .archray”." },
];

/** Download do programa de campo. Endereço curto para digitar no notebook: archray.com.br/campo */
export default function CampoPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[620px] flex-col justify-center px-5 py-12">
      <Link href="/" aria-label="ArchRay" className="mb-10 flex items-center gap-2.5">
        <BrandMark />
        <BrandLogo />
      </Link>
      <h1 className="font-serif text-[34px] leading-tight font-normal tracking-[-0.01em] sm:text-[40px]">ArchRay Campo</h1>
      <p className="mt-2 text-[16px] text-muted-foreground">O mapa de danos no seu notebook, sem precisar de internet.</p>
      <a href={CAMPO_DOWNLOAD} className={cn(buttonVariants({ size: "lg" }), "mt-7 w-full sm:w-fit")}>
        <Download className="size-4" aria-hidden /> Baixar para Windows
      </a>
      <p className="mt-2.5 text-[13px] text-muted-foreground">Versão de teste {CAMPO_VERSION} · Windows 10 ou 11, 64 bits</p>
      <ol className="mt-10 space-y-5 border-t pt-7">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="w-5 shrink-0 font-serif text-[18px] leading-6 text-brand">{i + 1}</span>
            <div>
              <h2 className="text-[15px] leading-6 font-medium">{s.title}</h2>
              <p className="text-[14px] leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-[14px] text-muted-foreground">
        De volta ao escritório,{" "}
        <Link href="/bens/importar" className="font-medium text-foreground underline underline-offset-4">
          abra o arquivo .archray na plataforma
        </Link>
        .
      </p>
    </main>
  );
}
