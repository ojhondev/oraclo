import Link from "next/link";
import { BrandLogo, BrandMarkAuto } from "@/components/brand";
import { DamageImage } from "@/components/hub/facade";

/** Moldura das telas de entrada: formulário à esquerda e, no computador, um mapa de danos de exemplo à direita. */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-9">
        <Link href="/" aria-label="HubScan: página inicial" className="flex w-fit items-center gap-2.5 rounded-lg">
          <BrandMarkAuto className="h-[26px]" />
          <BrandLogo className="text-[31px]" />
        </Link>
        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-12">
          <p className="label mb-3">{eyebrow}</p>
          <h1 className="h-display text-[clamp(40px,4.4vw,60px)]">{title}</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 border-t pt-6 text-[15px] text-muted-foreground">{footer}</p>
        </div>
      </main>
      <aside aria-hidden className="relative hidden overflow-hidden bg-brand lg:block">
        <div className="absolute inset-x-14 top-14 bottom-0 overflow-hidden rounded-t-3xl">
          <DamageImage view="matriz" box={[60, 330, 1230, 1300]} />
        </div>
        <p className="absolute bottom-10 left-24 rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-[#142127]">A IA sugere, você confirma</p>
      </aside>
    </div>
  );
}
