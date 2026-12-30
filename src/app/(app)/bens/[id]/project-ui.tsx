import Link from "next/link";
import { cn } from "@/lib/utils";
import { BetaBadge } from "@/components/beta-badge";
import { ScrollActiveTab } from "./scroll-active-tab";

/** Abas da tela de Projeto — a "barra de funcionalidades". */
export const TABS = [
  { id: "resumo", label: "Resumo" },
  { id: "vistas", label: "Vistas" },
  { id: "danos", label: "Danos" },
  { id: "vistorias", label: "Vistorias" },
  { id: "areas", label: "Áreas" },
  { id: "laudo", label: "Laudo" },
  { id: "desenhos", label: "Desenho técnico" },
  { id: "modelo3d", label: "Modelo 3D", beta: true },
  { id: "nuvem", label: "Nuvem de pontos", beta: true },
  { id: "ficha", label: "Ficha" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

export function parseTab(v: unknown): TabId {
  return TABS.some((t) => t.id === v) ? (v as TabId) : "resumo";
}

/** Link para uma aba, mantendo o filtro de vistoria. */
export function tabHref(siteId: string, tab: TabId, vistoria?: string | null) {
  const q = new URLSearchParams();
  if (tab !== "resumo") q.set("aba", tab);
  if (vistoria) q.set("vistoria", vistoria);
  const s = q.toString();
  return `/bens/${siteId}${s ? `?${s}` : ""}`;
}

export function TabBar({
  siteId,
  active,
  vistoria,
  counts,
}: {
  siteId: string;
  active: TabId;
  vistoria: string | null;
  counts: Partial<Record<TabId, number>>;
}) {
  return (
    <nav
      aria-label="Seções do projeto"
      data-tour="project-tabs"
      className="no-scrollbar sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 flex gap-1.5 overflow-x-auto border-b bg-background px-4 py-3 sm:px-8 lg:top-0 lg:px-10"
    >
      <ScrollActiveTab />
      {TABS.map((t) => {
        const on = t.id === active;
        const n = counts[t.id];
        return (
          <Link
            key={t.id}
            href={tabHref(siteId, t.id, vistoria)}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors",
              on ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t.label}
            {"beta" in t && t.beta && <BetaBadge />}
            {n != null && n > 0 && <span className={cn("rounded-full px-2 text-[13px] tabular-nums", on ? "bg-primary-foreground/20" : "bg-muted text-foreground")}>{n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Section({
  title,
  description,
  children,
  action,
  className,
  tone,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  /** ink = cartão escuro, para o quadro que mais importa na tela. */
  tone?: "ink";
}) {
  return (
    <section
      className={cn(
        "grid min-w-0 content-start gap-5 rounded-3xl border bg-card p-5 sm:p-6",
        tone === "ink" && "border-transparent bg-[#142127] text-white [--border:#2a3a41] [--muted-foreground:#b4c1c6] [--muted:#22323a] dark:border-border",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.03em]">{title}</h2>}
            {description && <p className="mt-1.5 max-w-[80ch] text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const KPI_TONES = { sky: "bg-sky", lilac: "bg-lilac", mint: "bg-mint", sand: "bg-sand", peach: "bg-peach" };

export function Kpi({ label, value, hint, tone = "sand", className }: { label: string; value: string; hint?: string; tone?: keyof typeof KPI_TONES; className?: string }) {
  return (
    <div className={cn("min-w-0 rounded-2xl px-4 py-4 sm:px-5", KPI_TONES[tone], className)}>
      <div className="truncate text-[14.5px] font-semibold">{label}</div>
      <div className="h-display mt-2 truncate pb-1 text-[clamp(28px,2.8vw,40px)] tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-[13.5px] leading-snug text-foreground/75">{hint}</div>}
    </div>
  );
}

/** Barra horizontal simples (sem biblioteca de gráficos). */
export function Bar({ label, value, max, right, color }: { label: React.ReactNode; value: number; max: number; right: string; color?: string }) {
  return (
    <li className="grid min-w-0 gap-1">
      <div className="flex min-w-0 items-baseline gap-2 text-[15px]">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="shrink-0 font-semibold tabular-nums">{right}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-foreground"
          style={{ width: `${max > 0 ? Math.max(2, (value / max) * 100) : 0}%`, ...(color && { background: color }) }}
        />
      </div>
    </li>
  );
}

export const PRIORITY_SHADES = ["bg-[#ff4400]", "bg-[#f2b81d]", "bg-[#5aa9e6]", "bg-[#9aa8ae]"];
export const PRIORITY_NAMES = ["Imediata", "Curto prazo", "Médio prazo", "Monitorar"];

/** Faixa empilhada com a distribuição das prioridades GUT e a legenda. */
export function PriorityBar({ rows, fmt }: { rows: { level: number; count: number; cents: number }[]; fmt: (cents: number) => string }) {
  const total = rows.reduce((s, r) => s + r.count, 0);
  return (
    <div className="grid min-w-0 gap-3">
      <div className="flex h-4 gap-0.5 overflow-hidden rounded-full bg-muted">
        {rows.map((r, i) => (r.count ? <div key={r.level} className={PRIORITY_SHADES[i]} style={{ width: `${(r.count / total) * 100}%` }} /> : null))}
      </div>
      <ul className="grid gap-2.5 text-[15px]">
        {rows.map((r, i) => (
          <li key={r.level} className="flex min-w-0 items-center gap-2">
            <span className={cn("size-3 shrink-0 rounded-full", PRIORITY_SHADES[i])} />
            <span className="min-w-0 flex-1 truncate">{PRIORITY_NAMES[i]}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {r.count} · {fmt(r.cents)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
