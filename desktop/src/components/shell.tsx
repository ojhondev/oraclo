import { Building2, FolderOpen, PanelLeft, Plus, WifiOff } from "lucide-react";
import { useEffect, useState, type ElementType, type ReactNode } from "react";
import type { Route } from "../App";
import { APP_VERSION } from "../lib/campo-file";
import { listProjects } from "../lib/store";
import type { Project } from "../lib/types";
import { useOpenFile } from "../lib/use-open-file";
import { ThemeSwitcher } from "./theme";
import { cx, Notice } from "./ui";

const KEY = "archray-menu-recolhido";
const narrow = window.matchMedia("(max-width: 1099px)");

/** Moldura das telas de projeto: a mesma barra lateral do site, só com o que existe no programa. */
export function Shell({ route, go, children }: { route: Route; go: (r: Route) => void; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(() => narrow.matches || localStorage.getItem(KEY) === "1");
  const [recent, setRecent] = useState<Project[]>([]);
  const file = useOpenFile(go);

  useEffect(() => {
    void listProjects().then((l) => setRecent(l.slice(0, 8))).catch(() => {});
  }, [route]);
  useEffect(() => {
    const fit = () => setCollapsed(narrow.matches || localStorage.getItem(KEY) === "1");
    narrow.addEventListener("change", fit);
    return () => narrow.removeEventListener("change", fit);
  }, []);

  const toggle = () => {
    localStorage.setItem(KEY, collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  };
  const item = (label: string, Icon: ElementType, onClick: () => void, active = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={cx("flex h-9 items-center gap-3 rounded-md px-2.5 text-left text-[14px] font-medium transition-colors", active ? "bg-sidebar-accent font-semibold" : "hover:bg-sidebar-accent", collapsed && "justify-center px-0!")}
    >
      <Icon className={cx("size-[18px] shrink-0", active ? "text-brand" : "text-sidebar-foreground/80")} />
      {!collapsed && label}
    </button>
  );
  const openId = route.screen === "project" ? route.id : null;

  return (
    <div className="flex min-h-full">
      <aside className={cx("sticky top-0 flex h-svh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200", collapsed ? "w-[68px]" : "w-[248px]")}>
        <div className={cx("flex items-center px-3 pt-3.5 pb-4", collapsed ? "flex-col gap-2" : "justify-between")}>
          <button type="button" aria-label="HubScan Campo: início" onClick={() => go({ screen: "home" })} className={cx("flex h-9 items-center rounded-lg hover:bg-sidebar-accent", collapsed ? "w-9 justify-center" : "gap-2 px-2")}>
            {collapsed ? (
              <img src="/icone.svg" alt="HubScan" className="size-7" />
            ) : (
              <>
                <img src="/logo.svg" alt="HubScan" className="h-[17px] w-auto dark:hidden" />
                <img src="/logo-claro.svg" alt="HubScan" className="hidden h-[17px] w-auto dark:block" />
              </>
            )}
          </button>
          <button type="button" aria-label={collapsed ? "Expandir menu" : "Recolher menu"} title={collapsed ? "Expandir menu" : "Recolher menu"} onClick={toggle} className="grid size-8 place-items-center rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground">
            <PanelLeft className="size-[18px]" />
          </button>
        </div>
        <nav className="grid gap-0.5 px-3">
          <button type="button" aria-label="Novo projeto" title="Novo projeto" onClick={() => go({ screen: "novo" })} className={cx("mb-2 flex h-9 items-center justify-center gap-2 rounded-md bg-brand text-[14px] font-semibold text-white hover:bg-brand-hover")}>
            <Plus className="size-[18px]" />
            {!collapsed && "Novo projeto"}
          </button>
          {item("Projetos", Building2, () => go({ screen: "home" }), route.screen === "home" || route.screen === "project")}
          {item("Abrir arquivo", FolderOpen, file.pick)}
        </nav>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3 pt-6 pb-4">
          {!collapsed && recent.length > 0 && (
            <>
              <p className="px-2.5 py-1 text-[13px] text-sidebar-foreground/70">Projetos recentes</p>
              <div className="mt-1 grid gap-0.5">
                {recent.map((p) => (
                  <button key={p.id} type="button" onClick={() => go({ screen: "project", id: p.id })} className={cx("truncate rounded-md px-2.5 py-1.5 text-left text-[14px] hover:bg-sidebar-accent", openId === p.id && "bg-sidebar-accent")}>
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className={cx("grid gap-2.5 border-t border-sidebar-border p-3", collapsed && "px-2")}>
          <ThemeSwitcher compact={collapsed} />
          <p className={cx("flex items-center gap-1.5 text-[12px] text-sidebar-foreground/70", collapsed ? "justify-center" : "px-1")} title="Tudo roda neste computador, sem internet">
            <WifiOff className="size-3.5 shrink-0" />
            {!collapsed && `Funciona offline · ${APP_VERSION}`}
          </p>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        {file.error && (
          <div className="px-8 pt-6 lg:px-10">
            <Notice>{file.error}</Notice>
          </div>
        )}
        {children}
      </main>
      {file.input}
    </div>
  );
}
