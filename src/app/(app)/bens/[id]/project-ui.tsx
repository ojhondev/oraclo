import { Box, CalendarDays, FileText, IdCard, ImageIcon, LayoutDashboard, LayoutGrid, Orbit, PenTool, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { SubNav } from "@/components/sub-nav";

/** Seções da tela de projeto: coluna ao lado do menu no computador, abas no celular. */
export const TABS = [
  { id: "resumo", label: "Resumo", icon: LayoutDashboard },
  { id: "vistas", label: "Vistas", icon: ImageIcon },
  { id: "danos", label: "Danos", icon: ShieldAlert },
  { id: "vistorias", label: "Vistorias", icon: CalendarDays },
  { id: "areas", label: "Áreas", icon: LayoutGrid },
  { id: "laudo", label: "Laudo", icon: FileText },
  { id: "desenhos", label: "Desenho técnico", icon: PenTool },
  { id: "modelo3d", label: "Modelo 3D", icon: Box, beta: true },
  { id: "nuvem", label: "Nuvem de pontos", icon: Orbit, beta: true },
  { id: "ficha", label: "Ficha", icon: IdCard },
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

export function ProjectNav({
  name,
  siteId,
  active,
  vistoria,
  counts,
}: {
  name: string;
  siteId: string;
  active: TabId;
  vistoria: string | null;
  counts: Partial<Record<TabId, number>>;
}) {
  const item = (t: (typeof TABS)[number]) => ({
    href: tabHref(siteId, t.id, vistoria),
    label: t.label,
    icon: <t.icon />,
    active: t.id === active,
    beta: "beta" in t && t.beta,
    count: counts[t.id],
  });
  return <SubNav title={name} tour="project-tabs" items={TABS.filter((t) => t.id !== "ficha").map(item)} footer={TABS.filter((t) => t.id === "ficha").map(item)} />;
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
        "grid min-w-0 content-start gap-4 rounded-2xl border bg-card p-4 sm:p-6",
        tone === "ink" && "border-transparent bg-[#451d3f] text-white [--border:rgb(255_255_255/0.18)] [--muted-foreground:rgb(255_255_255/0.78)] [--muted:rgb(255_255_255/0.12)]",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            {title && <h2 className="text-[18px] leading-tight font-semibold">{title}</h2>}
            {description && <p className="mt-1 max-w-[80ch] text-[14px] leading-5 text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, hint, className }: { label: string; value: string; hint?: string; className?: string }) {
  return (
    <div className={cn("min-w-0 bg-card p-4 sm:px-5", className)}>
      <div className="truncate text-[13px] font-medium text-muted-foreground">{label}</div>
      <div className="h-display mt-1 truncate text-[24px] leading-8 tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-[13px] leading-[18px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

/** Barra horizontal simples (sem biblioteca de gráficos). */
export function Bar({ label, value, max, right, color }: { label: React.ReactNode; value: number; max: number; right: string; color?: string }) {
  return (
    <li className="grid min-w-0 gap-1">
      <div className="flex min-w-0 items-baseline gap-2 text-[14px]">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="shrink-0 font-semibold tabular-nums">{right}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-accent">
        <div
          className="h-full rounded-full bg-primary"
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
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted">
        {rows.map((r, i) => (r.count ? <div key={r.level} className={PRIORITY_SHADES[i]} style={{ width: `${(r.count / total) * 100}%` }} /> : null))}
      </div>
      <ul className="grid gap-2.5 text-[14px]">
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
