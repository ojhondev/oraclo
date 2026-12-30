"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  ChevronsUpDown,
  Box,
  Building2,
  Layers,
  LogOut,
  Menu,
  PanelLeft,
  Plus,
  Video,
  CloudUpload,
  FlaskConical,
  Search,
  Sparkles,
  GraduationCap,
  ChevronLeft,
  CircleHelp,
  Inbox,
  ImageIcon,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo, BrandMark, BrandMarkAuto } from "@/components/brand";
import { ThemeSwitcher } from "@/components/theme";
import { BetaBadge } from "@/components/beta-badge";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HELP_EVENT } from "@/components/help";
import { initials } from "@/lib/format";
import { roles } from "@/lib/labels";
import { logout } from "@/app/login/actions";
import type { SessionUser } from "@/lib/auth";
import type { Recent } from "@/lib/recent";
import { ProjectItem } from "@/components/project-item";
import { usePendingUploads } from "@/lib/use-pending-uploads";


const ITEMS: { href: string; label: string; icon: React.ElementType; match: (p: string) => boolean; beta?: boolean }[] = [
  { href: "/", label: "Projetos", icon: Building2, match: (p: string) => p === "/" || (p.startsWith("/bens") && !p.includes("/ortofotos/") && !p.includes("/modelos/")) },
  { href: "/capturar", label: "Capturar", icon: Video, match: (p: string) => p.startsWith("/capturar") },
  { href: "/envios", label: "Envios", icon: CloudUpload, match: (p: string) => p.startsWith("/envios") },
  { href: "/mapas", label: "Mapas de danos", icon: ImageIcon, match: (p: string) => p.startsWith("/mapas") || p.includes("/ortofotos/") },
  { href: "/modelos", label: "Modelo 3D", icon: Box, beta: true, match: (p: string) => p.startsWith("/modelos") || p.includes("/modelos/") },
  { href: "/biblioteca", label: "Danos e preços", icon: Layers, match: (p: string) => p.startsWith("/biblioteca") },
  { href: "/equipe", label: "Equipe", icon: Users, match: (p: string) => p.startsWith("/equipe") },
  { href: "/academy", label: "Academy", icon: GraduationCap, match: (p: string) => p.startsWith("/academy") },
  { href: "/index", label: "Novidades", icon: Sparkles, match: (p: string) => p.startsWith("/index") },
];

/** Nome curto embaixo do ícone, com a barra recolhida. */
const SHORT: Record<string, string> = { "/mapas": "Mapas", "/modelos": "3D", "/biblioteca": "Preços", "/lab/cadastro": "Lab", "/solicitacoes": "Pedidos" };

import { COLLAPSE_COOKIE } from "@/lib/ui-prefs";

/** Rota da tela. Na prévia de desenvolvimento (/previa/...), devolve a rota que ela imita. */
const useScreenPath = () => {
  const p = usePathname();
  return process.env.NODE_ENV !== "production" && p.startsWith("/previa") ? p.slice(7) || "/" : p;
};

function IconButton({ label, children, ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="grid size-9 place-items-center rounded-full text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          {...props}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

function Group({ title, empty, children, collapsed }: { title: string; empty: string; children: React.ReactNode[]; collapsed: boolean }) {
  const [open, setOpen] = useState(true);
  if (collapsed) return null;
  return (
    <div className={`mt-6 px-3 [@media(max-height:860px)]:mt-3`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-[13.5px] font-semibold text-sidebar-foreground/65 hover:text-sidebar-foreground [@media(max-height:860px)]:text-[13px]`}
      >
        {title}
        <ChevronDown className={cn("size-4 transition-transform", !open && "-rotate-90")} />
      </button>
      {open && (
        <div className="mt-1 grid gap-0.5">
          {children.length ? children : <p className="px-2 py-1 text-[13.5px] text-sidebar-foreground/65">{empty}</p>}
        </div>
      )}
    </div>
  );
}

function AccountMenu({ user, collapsed, onNavigate }: { user: SessionUser; collapsed: boolean; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const go = () => {
    setOpen(false);
    onNavigate?.();
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "flex w-full items-center gap-2.5 rounded-2xl p-2 text-left transition-colors hover:bg-sidebar-accent",
            open && "bg-sidebar-accent",
            collapsed && "justify-center",
          )}
        >
          <Avatar className="size-8 after:hidden">
            <AvatarFallback className="bg-[#ffd9c8] text-[11px] font-bold text-[#142127]">{initials(user.name)}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-[14px]">{user.name}</span>
                <span className="truncate text-[12px] text-sidebar-foreground/70">{user.orgName}</span>
              </span>
              <ChevronsUpDown className="size-4 text-sidebar-foreground/70" />
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" sideOffset={8} className="w-[280px] rounded-2xl p-2 shadow-lg">
        <div className="flex items-center gap-2.5 px-2.5 py-2">
          <Avatar className="size-9">
            <AvatarFallback className="bg-peach text-[12px] font-bold text-foreground">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <span className="grid min-w-0 leading-tight">
            <span className="truncate text-[14px] font-medium">{user.name}</span>
            <span className="truncate text-[12.5px] text-muted-foreground">{user.email}</span>
          </span>
        </div>
        <div className="mx-1 my-1 border-t" />
        <div className="px-2.5 py-1.5 text-[12.5px] text-muted-foreground">
          {user.orgName} · {roles[user.role]}
        </div>
        <div className="mx-1 my-1 border-t" />
        <div className="px-2.5 pt-1.5 pb-2">
          <p className="mb-1.5 text-[12.5px] text-muted-foreground">Aparência</p>
          <ThemeSwitcher />
        </div>
        <div className="mx-1 my-1 border-t" />
        <MenuLink href="/perfil" icon={UserRound} onClick={go}>Meu perfil</MenuLink>
        <MenuLink href="/equipe" icon={Users} onClick={go}>Equipe</MenuLink>
        <MenuLink href="/biblioteca" icon={Layers} onClick={go}>Biblioteca de danos</MenuLink>
        <div className="mx-1 my-1 border-t" />
        <form action={logout}>
          <button className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14.5px] hover:bg-muted">
            <LogOut className="size-4 text-muted-foreground" /> Sair
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function MenuLink({ href, icon: Icon, children, onClick }: { href: string; icon: React.ElementType; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14.5px] hover:bg-muted">
      <Icon className="size-4 text-muted-foreground" /> {children}
    </Link>
  );
}

function NavContent({
  user,
  recent,
  collapsed,
  onToggle,
  onNavigate,
}: {
  user: SessionUser;
  recent: Recent;
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = useScreenPath();
  const { total: pendingUploads } = usePendingUploads();
  return (
    <div className="flex h-full flex-col">
      <div className={cn(`flex items-center px-3 pt-3.5 pb-4 [@media(max-height:860px)]:pt-2.5 [@media(max-height:860px)]:pb-2`, collapsed ? "flex-col gap-2" : "justify-between")}>
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="HubScan: início"
          className={cn("flex h-9 items-center rounded-lg hover:bg-sidebar-accent", collapsed ? "w-12 justify-center" : "gap-2 px-2")}
        >
          <BrandMark onDark className={collapsed ? "h-6" : "h-4"} />
          {!collapsed && <BrandLogo className="text-[19px]" />}
        </Link>
        <div className={cn("flex items-center gap-0.5", collapsed && "flex-col")}>
          <Link href="/?buscar=1" onClick={onNavigate} aria-label="Buscar" className="grid size-9 place-items-center rounded-full text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground">
            <Search className="size-[18px]" />
          </Link>
          {onToggle && (
            <IconButton label={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"} onClick={onToggle}>
              <PanelLeft className="size-[18px]" />
            </IconButton>
          )}
        </div>
      </div>

      <nav className="grid gap-0.5 px-3">
        <Link
          href="/bens/novo"
          onClick={onNavigate}
          data-tour="novo"
          className={cn(
            `mb-2 flex h-11 items-center justify-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold text-[#142127] hover:bg-[#e0e5e7] [@media(max-height:860px)]:h-9 [@media(max-height:860px)]:text-[14px]`,
            collapsed && "mx-auto size-11 px-0",
          )}
          title="Novo projeto"
        >
          <Plus className="size-[18px]" />
          {!collapsed && "Novo projeto"}
        </Link>
        {[
          ...ITEMS,
          // laboratório (módulos experimentais, como o levantamento cadastral): só admin
          ...(user.role === "admin"
            ? [{ href: "/lab/cadastro", label: "Laboratório", icon: FlaskConical, match: (p: string) => p.startsWith("/lab"), beta: true }]
            : []),
          // pedidos de diagnóstico do site: só para a equipe do HubScan
          ...(user.platformRole === "operador"
            ? [{ href: "/solicitacoes", label: "Solicitações", icon: Inbox, match: (p: string) => p.startsWith("/solicitacoes"), beta: false }]
            : []),
        ].map(({ href, label, icon: Icon, match, beta }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={label}
              data-tour={href === "/" ? "nav-bens" : `nav-${href.slice(1)}`}
              className={cn(
                "flex items-center rounded-xl transition-colors",
                collapsed
                  ? `min-h-[52px] flex-col justify-center gap-1 px-1 py-1.5 text-center text-[11px] leading-[1.1] font-semibold [@media(max-height:860px)]:min-h-[42px]`
                  : `h-10 gap-3 px-3 text-[15px] font-medium [@media(max-height:860px)]:h-[33px] [@media(max-height:860px)]:text-[14px]`,
                active ? "bg-sidebar-primary font-bold text-white" : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-white",
              )}
            >
              <span className="relative">
                <Icon className={cn(collapsed ? "size-5" : "size-[18px]")} />
                {href === "/envios" && pendingUploads > 0 && collapsed && <span className="absolute -top-1 -right-1 size-2 rounded-full bg-brand" />}
              </span>
              {collapsed ? (
                <span>{SHORT[href] ?? label}</span>
              ) : (
                <>
                  <span className="flex-1">{label}</span>
                  {beta && <BetaBadge />}
                  {href === "/envios" && pendingUploads > 0 && (
                    <span className="rounded-full bg-white px-1.5 text-[12px] leading-[18px] font-bold text-[#142127] tabular-nums" title="Quadros guardados neste aparelho, esperando envio">
                      {pendingUploads}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-4">
        <Group title="Projetos recentes" empty="Nenhum projeto" collapsed={collapsed}>
          {recent.sites.map((s) => (
            <ProjectItem key={s.id} site={s} role={user.role} active={pathname === `/bens/${s.id}`} onNavigate={onNavigate} />
          ))}
        </Group>
      </div>

      <div className={`p-2 [@media(max-height:860px)]:p-1.5`}>
        <AccountMenu user={user} collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function AppSidebar({ user, recent, initialCollapsed }: { user: SessionUser; recent: Recent; initialCollapsed: boolean }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const toggle = () =>
    setCollapsed((c) => {
      // cookie lido no servidor para a barra já renderizar no estado certo
      document.cookie = `${COLLAPSE_COOKIE}=${c ? "0" : "1"}; path=/; max-age=31536000; samesite=lax`;
      return !c;
    });
  return (
    <aside
      data-app-sidebar
      className={cn(
        "sticky top-0 hidden h-svh shrink-0 bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:block",
        collapsed ? "w-[88px]" : "w-[248px]",
      )}
    >
      <NavContent user={user} recent={recent} collapsed={collapsed} onToggle={toggle} />
    </aside>
  );
}

/** Telas de tela cheia: têm barra própria e no celular não usam as barras do app. */
const isImmersive = (p: string) => /\/ortofotos\/(?!nova)[^/]+$|\/comparar$|^\/bens\/[^/]+\/modelos\/[^/]+$|^\/app-captura/.test(p);

/** Título e destino do "voltar" da barra superior, nas telas internas. */
function screenOf(p: string): { title: string; back: string } | null {
  if (p === "/bens/novo") return { title: "Novo projeto", back: "/" };
  if (p === "/academy/glossario") return { title: "Glossário", back: "/academy" };
  if (p.startsWith("/academy/")) return { title: "Aula", back: "/academy" };
  const m = p.match(/^\/bens\/([^/]+)(\/.*)?$/);
  if (!m) return null;
  if (!m[2]) return { title: "Projeto", back: "/" };
  const back = `/bens/${m[1]}`;
  if (m[2].startsWith("/ortofotos/nova")) return { title: "Nova vista", back };
  if (m[2] === "/editar") return { title: "Editar projeto", back };
  if (m[2].startsWith("/capturas")) return { title: "Fotos de campo", back };
  return { title: "Projeto", back };
}

/** Barra superior do celular: marca nas telas principais, voltar e título nas internas. */
export function MobileBar() {
  const pathname = useScreenPath();
  if (isImmersive(pathname)) return null;
  const screen = screenOf(pathname);
  const iconBtn = "grid size-11 place-items-center rounded-full text-foreground hover:bg-muted";
  return (
    <div className="sticky top-0 z-30 border-b bg-background pt-[env(safe-area-inset-top)] lg:hidden print:hidden">
      <div className="flex h-14 items-center gap-1 px-2">
        {screen ? (
          <>
            <Link href={screen.back} aria-label="Voltar" className={iconBtn}>
              <ChevronLeft className="size-6" />
            </Link>
            <span className="min-w-0 flex-1 truncate text-[17px] font-semibold">{screen.title}</span>
          </>
        ) : (
          <Link href="/" aria-label="HubScan: início" className="flex min-w-0 flex-1 items-center gap-2 px-2">
            <BrandMarkAuto className="h-4" />
            <BrandLogo className="text-[18px]" />
          </Link>
        )}
        <Link href="/?buscar=1" aria-label="Buscar" className={iconBtn}>
          <Search className="size-5" />
        </Link>
        <button aria-label="Ajuda" onClick={() => window.dispatchEvent(new Event(HELP_EVENT))} className={iconBtn}>
          <CircleHelp className="size-5" />
        </button>
      </div>
    </div>
  );
}

/** Barra de abas do celular, como nos apps nativos; o resto do menu fica em "Mais". */
export function MobileTabBar({ user, recent }: { user: SessionUser; recent: Recent }) {
  const pathname = useScreenPath();
  const [more, setMore] = useState(false);
  if (isImmersive(pathname)) return null;
  const close = () => setMore(false);
  const tabs = [
    { href: "/", label: "Projetos", icon: Building2, on: pathname === "/" || (pathname.startsWith("/bens") && pathname !== "/bens/novo") },
    { href: "/mapas", label: "Mapas", icon: ImageIcon, on: pathname.startsWith("/mapas") },
    { href: "/academy", label: "Academy", icon: GraduationCap, on: pathname.startsWith("/academy") },
  ];
  const tabClass = "flex min-w-0 flex-col items-center justify-center gap-1 text-[11.5px] font-semibold";
  const tab = (t: (typeof tabs)[number]) => (
    <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined} className={cn(tabClass, t.on ? "text-foreground" : "text-muted-foreground")}>
      <span className={cn("grid h-7 w-12 place-items-center rounded-full", t.on && "bg-brand text-white")}>
        <t.icon className="size-5" />
      </span>
      {t.label}
    </Link>
  );
  const extra = [
    { href: "/bens/novo", label: "Novo projeto", icon: Plus },
    { href: "/biblioteca", label: "Danos e preços", icon: Layers },
    { href: "/modelos", label: "Modelo 3D", icon: Box },
    { href: "/equipe", label: "Equipe", icon: Users },
    { href: "/perfil", label: "Meu perfil", icon: UserRound },
    { href: "/index", label: "Novidades", icon: Sparkles },
    ...(user.platformRole === "operador" ? [{ href: "/solicitacoes", label: "Solicitações", icon: Inbox }] : []),
  ];
  return (
    <>
      {/* reserva o espaço da barra no fim da página */}
      <div className="h-[calc(3.75rem+env(safe-area-inset-bottom))] shrink-0 lg:hidden print:hidden" />
      <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        <div className="grid h-[3.75rem] grid-cols-5">
          {tabs.slice(0, 2).map(tab)}
          <Link href="/capturar" aria-label="Capturar" className={tabClass}>
            <span className={cn("grid size-11 place-items-center rounded-full bg-foreground text-background", pathname === "/capturar" && "bg-brand text-white")}>
              <Video className="size-6" />
            </span>
          </Link>
          {tab(tabs[2]!)}
          <button onClick={() => setMore(true)} className={cn(tabClass, more ? "text-foreground" : "text-muted-foreground")}>
            <span className="grid h-7 w-12 place-items-center">
              <Menu className="size-5" />
            </span>
            Mais
          </button>
        </div>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="[--sidebar-accent:var(--muted)] [--sidebar-foreground:var(--foreground)] max-h-[85svh] gap-0 rounded-t-3xl p-0">
          <SheetTitle className="sr-only">Mais opções</SheetTitle>
          <div className="thin-scroll grid gap-5 overflow-y-auto px-4 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-3 pr-8">
              <Avatar className="size-10">
                <AvatarFallback className="bg-peach text-[13px] font-bold text-foreground">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="grid min-w-0 leading-tight">
                <span className="truncate text-[15px] font-medium">{user.name}</span>
                <span className="truncate text-[13px] text-muted-foreground">
                  {user.orgName} · {roles[user.role]}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {extra.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={close} className="grid justify-items-center gap-1.5 rounded-2xl border px-1 py-3.5 text-center text-[13px] font-medium leading-tight">
                  <Icon className="size-5 text-foreground/80" />
                  {label}
                </Link>
              ))}
            </div>
            {recent.sites.length > 0 && (
              <div className="grid gap-1">
                <p className="label px-1">Projetos recentes</p>
                {recent.sites.slice(0, 6).map((s) => (
                  <ProjectItem key={s.id} site={s} role={user.role} active={false} onNavigate={close} className="[&_a]:py-2.5 [&_a]:text-[15px]" />
                ))}
                <p className="px-1 text-[12px] text-muted-foreground">Segure um projeto para renomear, duplicar ou excluir.</p>
              </div>
            )}
            <div className="grid gap-2">
              <p className="label px-1">Aparência</p>
              <ThemeSwitcher />
            </div>
            <form action={logout}>
              <button className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-input text-[15px] font-semibold">
                <LogOut className="size-4 text-muted-foreground" /> Sair
              </button>
            </form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
