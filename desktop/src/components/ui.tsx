import type { ComponentProps, ElementType, ReactNode } from "react";

// Mesmo desenho dos componentes do site (src/components/ui e page-header), sem as dependências dele.
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const VARIANT = {
  default: "border-transparent bg-primary text-primary-foreground hover:bg-primary-hover",
  brand: "border-transparent bg-brand text-white hover:bg-brand-hover",
  outline: "border-field bg-background hover:border-primary-line hover:bg-primary-soft dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
  secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
  ghost: "border-transparent hover:bg-muted dark:hover:bg-muted/50",
};
const SIZE = {
  default: "h-9 gap-2 px-4 text-[14px]",
  sm: "h-8 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5",
  lg: "h-10 gap-2 px-5 text-[15px]",
  icon: "size-9",
};

export function Button({ variant = "default", size = "default", className, ...props }: ComponentProps<"button"> & { variant?: keyof typeof VARIANT; size?: keyof typeof SIZE }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-md border bg-clip-padding font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...props}
    />
  );
}

const FIELD = "h-9 w-full min-w-0 rounded-md border border-field bg-transparent px-3.5 py-1 text-[15px] transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30";
export const Input = ({ className, ...props }: ComponentProps<"input">) => <input className={cx(FIELD, className)} {...props} />;

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-[14px] font-semibold">
      {label}
      {children}
    </label>
  );
}

export const Badge = ({ className, ...props }: ComponentProps<"span">) => <span className={cx("inline-flex h-6 items-center gap-1 rounded-md bg-secondary px-2.5 text-[12px] font-semibold text-secondary-foreground", className)} {...props} />;

export function PageHeader({ title, eyebrow, description, actions }: { title: ReactNode; eyebrow?: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end gap-4 px-8 pt-8 pb-6 lg:px-10">
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="label mb-1 truncate">{eyebrow}</p>}
        <h1 className="h-display text-[32px]">{title}</h1>
        {description && <p className="mt-2.5 text-[15.5px] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, description, action, children }: { title: string; description?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid min-w-0 content-start gap-4 rounded-3xl border bg-card p-6">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">{title}</h2>
          {description && <p className="mt-1 text-[14px] text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: ElementType; title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-2 rounded-3xl bg-sand px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-xl border bg-background text-brand">
        <Icon className="size-4.5" />
      </span>
      <p className="mt-1 text-[18px] font-semibold">{title}</p>
      {children && <div className="max-w-sm text-[14.5px]">{children}</div>}
    </div>
  );
}

export function Notice({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return (
    <p role={ok ? "status" : "alert"} className={cx("rounded-xl px-3.5 py-2.5 text-[13.5px]", ok ? "bg-mint font-medium" : "bg-destructive/10 text-destructive")}>
      {children}
    </p>
  );
}

/** Cor da legenda: faixa para linhas, ponto para pontos, cheia para áreas. */
export function Swatch({ color, geometry }: { color: string; geometry: "area" | "linha" | "ponto" }) {
  const background = geometry === "linha" ? `linear-gradient(transparent 40%, ${color} 40% 62%, transparent 62%)` : geometry === "ponto" ? `radial-gradient(circle, ${color} 45%, transparent 50%)` : color;
  return <span aria-hidden className="size-3.5 shrink-0 rounded-[3px] border border-black/10" style={{ background }} />;
}
