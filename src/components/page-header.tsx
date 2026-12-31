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
    <header className={cn("flex flex-col gap-4 px-4 pt-6 pb-6 sm:flex-row sm:flex-wrap sm:items-start sm:px-8 lg:px-12 lg:pt-10", className)}>
      <div className="min-w-0 flex-1 sm:basis-[24rem]">
        {crumbs && (
          <nav aria-label="Caminho" className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-muted-foreground">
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
        <h1 className="h-display text-[28px] lg:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-[80ch] text-[16px] leading-6 text-pretty text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 max-lg:has-[>.max-lg\:hidden:only-child]:hidden max-sm:[&_a]:flex-1 max-sm:[&_button]:flex-1 max-sm:[&>*]:flex-1">{actions}</div>}
    </header>
  );
}

export function PageBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("min-w-0 px-4 pb-16 sm:px-8 lg:px-12", className)}>{children}</div>;
}

/** Estado vazio: diz o que falta e traz a ação que resolve,. */
export function EmptyState({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children?: React.ReactNode }) {
  return (
    <div className="grid min-h-[300px] place-content-center justify-items-center gap-2 rounded-3xl bg-muted px-6 py-12 text-center">
      <Icon className="mb-1 size-9 text-field" strokeWidth={1.5} />
      <p className="h-display text-[24px]">{title}</p>
      {children && <div className="max-w-md text-[14px] leading-5">{children}</div>}
    </div>
  );
}
