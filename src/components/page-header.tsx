import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  eyebrow,
  crumbs,
  description,
  actions,
  className,
}: {
  title: React.ReactNode;
  eyebrow?: string;
  /** Caminho até aqui, como "Projetos › Igreja matriz". O último item é a própria tela. */
  crumbs?: { href?: string; label: string }[];
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-5 px-4 pt-6 pb-6 sm:flex-row sm:flex-wrap sm:items-end sm:px-8 sm:pt-10 sm:pb-8 lg:px-10", className)}>
      <div className="min-w-0 flex-1 sm:basis-[24rem]">
        {crumbs && (
          <nav aria-label="Caminho" className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] text-muted-foreground max-lg:hidden">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex min-w-0 items-center gap-2">
                {i > 0 && <span aria-hidden>›</span>}
                {c.href ? (
                  <Link href={c.href} className="rounded hover:text-foreground hover:underline hover:underline-offset-4">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="truncate font-semibold text-foreground">
                    {c.label}
                  </span>
                )}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && <p className="label mb-2">{eyebrow}</p>}
        <h1 className="h-display text-[clamp(32px,3.4vw,48px)]">{title}</h1>
        {description && <p className="mt-3 max-w-[68ch] text-[16px] leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 max-sm:[&_a]:flex-1 max-sm:[&_button]:flex-1 max-sm:[&>*]:flex-1">{actions}</div>}
    </header>
  );
}

export function PageBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("min-w-0 px-4 pb-16 sm:px-8 lg:px-10", className)}>{children}</div>;
}

/** Estado vazio: diz o que falta e traz a ação que resolve, sobre papel milimetrado. */
export function EmptyState({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children?: React.ReactNode }) {
  return (
    <div className="paper-grid grid rounded-3xl border p-4 sm:p-8">
      <div className="mx-auto grid w-full max-w-md justify-items-center gap-3 rounded-2xl border bg-card px-6 py-9 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-peach text-foreground">
          <Icon className="size-5.5" />
        </span>
        <p className="h-display text-[24px]">{title}</p>
        {children && <div className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}
