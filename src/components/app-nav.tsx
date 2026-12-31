"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Box,
  Building2,
  CircleHelp,
  CloudUpload,
  FlaskConical,
  FolderOpen,
  GraduationCap,
  House,
  ImageIcon,
  Inbox,
  Layers,
  LogOut,
  Menu,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  UserRound,
  Users,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand";
import { ThemeSwitcher } from "@/components/theme";
import { BetaBadge } from "@/components/beta-badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HELP_EVENT } from "@/components/help";
import { initials } from "@/lib/format";
import { roles } from "@/lib/labels";
import { logout } from "@/app/login/actions";
import type { SessionUser } from "@/lib/auth";
import type { Recent } from "@/lib/recent";
import { ProjectItem } from "@/components/project-item";
import { SubNav } from "@/components/sub-nav";
import { usePendingUploads } from "@/lib/use-pending-uploads";
import { COLLAPSE_COOKIE } from "@/lib/ui-prefs";

type Item = { href: string; label: string; icon: React.ElementType; match: (p: string) => boolean; beta?: boolean };

const starts = (h: string) => (p: string) => p.startsWith(h);

/** O trabalho do dia a dia. */
const WORK: Item[] = [
  { href: "/", label: "Projetos", icon: House, match: (p) => p === "/" || p.startsWith("/projeto") || (p.startsWith("/bens") && !p.includes("/ortofotos/") && !p.includes("/modelos/")) },
  { href: "/mapas", label: "Mapas de danos", icon: ImageIcon, match: (p) => p.startsWith("/mapas") || p.includes("/ortofotos/") },
  { href: "/modelos", label: "Modelo 3D", icon: Box, beta: true, match: (p) => p.startsWith("/modelos") || p.includes("/modelos/") },
  { href: "/capturar", label: "Capturar", icon: Video, match: starts("/capturar") },
  { href: "/envios", label: "Envios", icon: CloudUpload, match: starts("/envios") },
];
/** O escritório e o apoio. */
const OFFICE: Item[] = [
  { href: "/biblioteca", label: "Danos e preços", icon: Layers, match: starts("/biblioteca") },
  { href: "/equipe", label: "Equipe", icon: Users, match: starts("/equipe") },
  { href: "/academy", label: "Academy", icon: GraduationCap, match: starts("/academy") },
  { href: "/index", label: "Novidades", icon: Sparkles, match: starts("/index") },
];
const itemsFor = (user: SessionUser): [Item[], Item[]] => [
  WORK,
  [
    ...OFFICE,
    // laboratório (módulos experimentais, como o levantamento cadastral): só admin
    ...(user.role === "admin" ? [{ href: "/lab/cadastro", label: "Laboratório", icon: FlaskConical, beta: true, match: (p: string) => p.startsWith("/lab") }] : []),
    // pedidos de diagnóstico do site: só para a equipe do HubScan
    ...(user.platformRole === "operador" ? [{ href: "/solicitacoes", label: "Solicitações", icon: Inbox, match: starts("/solicitacoes") }] : []),
  ],
];

/** Rota da tela. Na prévia de desenvolvimento (/previa/...), devolve a rota que ela imita. */
const useScreenPath = () => {
  const p = usePathname();
  return process.env.NODE_ENV !== "production" && p.startsWith("/previa") ? p.slice(7) || "/" : p;
};

/** Telas de tela cheia: têm barra própria e dispensam o menu e o topo. */
const isImmersive = (p: string) => /\/ortofotos\/(?!nova)[^/]+$|\/comparar$|^\/bens\/[^/]+\/modelos\/[^/]+$|^\/app-captura|^\/lab\/cadastro\/[^/]+|^\/laboratorio\/vista/.test(p);

const openHelp = () => window.dispatchEvent(new Event(HELP_EVENT));

/* ───────── Criar ───────── */

const CREATE = [
  { href: "/bens/novo", icon: Building2, title: "Projeto", body: "Cadastre o imóvel que vai ser diagnosticado" },
  { href: "/capturar", icon: Video, title: "Captura em campo", body: "Filme ou fotografe a fachada com o celular" },
  { href: "/bens/importar", icon: FolderOpen, title: "Arquivo de campo", body: "Abra um .hubscan feito no programa de Windows" },
  { href: "/equipe", icon: UserPlus, title: "Convite", body: "Chame alguém do escritório ou da obra" },
];

function CreateMenu({ wide, onOpenChange, onNavigate }: { wide: boolean; onOpenChange?: (o: boolean) => void; onNavigate?: () => void }) {
  const [open, setOpenState] = useState(false);
  // na gaveta do celular o painel abre embaixo do botão: ao lado ele sairia da tela
  const drawer = !onOpenChange;
  const setOpen = (o: boolean) => {
    setOpenState(o);
    onOpenChange?.(o);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-tour="novo"
          aria-label="Criar"
          className={cn("flex h-10 items-center rounded-md bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-brand-hover lg:h-8", wide ? "w-full gap-2 px-2" : "w-8 justify-center")}
        >
          <Plus className="size-4 shrink-0" />
          {wide && "Criar"}
        </button>
      </PopoverTrigger>
      <PopoverContent side={drawer ? "bottom" : "right"} align="start" sideOffset={8} collisionPadding={12} className={cn("gap-0 p-2", drawer ? "w-(--radix-popover-trigger-width)" : "w-[320px]")}>
        {CREATE.map(({ href, icon: Icon, title, body }) => (
          <Link
            key={href}
            href={href}
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className="flex items-center gap-3 rounded-md p-2 hover:bg-muted"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border bg-background text-brand">
              <Icon className="size-[18px]" />
            </span>
            <span className="grid min-w-0">
              <span className="text-[14px] leading-5 font-medium">{title}</span>
              <span className="text-[13px] leading-[18px] text-muted-foreground">{body}</span>
            </span>
          </Link>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/* ───────── Menu lateral ───────── */

function NavList({ user, recent, wide, onNavigate, onMenu }: { user: SessionUser; recent: Recent; wide: boolean; onNavigate?: () => void; onMenu?: (o: boolean) => void }) {
  const pathname = useScreenPath();
  const { total: pendingUploads } = usePendingUploads();
  const [work, office] = itemsFor(user);
  const row = ({ href, label, icon: Icon, match, beta }: Item) => {
    const active = match(pathname);
    const pending = href === "/envios" && pendingUploads > 0;
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={wide ? undefined : label}
        title={wide ? undefined : label}
        data-tour={href === "/" ? "nav-bens" : `nav-${href.slice(1)}`}
        className={cn(
          "relative flex h-10 items-center rounded-md text-[14px] whitespace-nowrap transition-colors lg:h-8",
          wide ? "w-full gap-2 px-2" : "w-8 justify-center",
          active ? "bg-background font-semibold text-foreground" : "text-foreground/85 hover:bg-accent",
        )}
      >
        <Icon className={cn("size-[18px] shrink-0", active ? "fill-brand/20 text-brand" : "text-muted-foreground")} />
        {wide && (
          <>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {beta && <BetaBadge />}
            {pending && (
              <span className="rounded-sm bg-peach px-1.5 text-[12px] leading-5 font-medium tabular-nums" title="Quadros guardados neste aparelho, esperando envio">
                {pendingUploads}
              </span>
            )}
          </>
        )}
        {!wide && pending && <span className="absolute top-1 right-1 size-2 rounded-full bg-brand" />}
      </Link>
    );
  };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-2 pt-4 pb-1">
        <CreateMenu wide={wide} onOpenChange={onMenu} onNavigate={onNavigate} />
      </div>
      <nav aria-label="Navegação principal" className="no-scrollbar grid min-h-0 flex-1 content-start gap-1 overflow-x-hidden overflow-y-auto px-2 py-2">
        {work.map(row)}
        <div className="my-1.5 border-t" />
        {office.map(row)}
        {wide && recent.sites.length > 0 && (
          <div className="mt-2 grid gap-0.5 border-t pt-3">
            <p className="px-2 pb-1 text-[13px] font-medium text-muted-foreground">Projetos recentes</p>
            {recent.sites.map((s) => (
              <ProjectItem key={s.id} site={s} role={user.role} active={pathname === `/bens/${s.id}`} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </nav>
      {wide && (
        <div className="shrink-0 p-2 [@media(max-height:700px)]:hidden">
          <Link href="/academy" onClick={onNavigate} className="group flex items-center gap-2 rounded-2xl bg-[#451d3f] p-3 text-white hover:bg-[#572d4e]">
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="text-[14px] leading-5 font-semibold">Aprenda no Academy</span>
              <span className="text-[13px] leading-[18px] whitespace-normal text-white/80">Aulas curtas, com passo a passo e prints</span>
            </span>
            <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

/** Barra de ícones de 48 px. Abre por cima do conteúdo ao passar o mouse; o botão do topo a deixa fixa. */
function Rail({ user, recent, pinned }: { user: SessionUser; recent: Recent; pinned: boolean }) {
  const [hover, setHover] = useState(false);
  const [menu, setMenu] = useState(false);
  const wide = pinned || hover || menu;
  return (
    <div data-app-sidebar className={cn("sticky top-12 z-30 hidden h-[calc(100svh-3rem)] shrink-0 lg:block print:hidden", pinned ? "w-60" : "w-12")}>
      <aside
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={cn("absolute inset-y-0 left-0 overflow-hidden bg-chrome transition-[width] duration-150", wide ? "w-60" : "w-12", wide && !pinned && "border-r shadow-(--shadow-float)")}
      >
        <NavList user={user} recent={recent} wide={wide} onNavigate={() => setHover(false)} onMenu={setMenu} />
      </aside>
    </div>
  );
}

/* ───────── Topo ───────── */

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Busca geral (Ctrl K): telas e projetos recentes; o que não estiver aqui segue para a busca de projetos. */
function SearchDialog({ open, setOpen, user, recent }: { open: boolean; setOpen: (o: boolean) => void; user: SessionUser; recent: Recent }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const t = norm(q.trim());
  const has = (s: string) => !t || norm(s).includes(t);
  const [work, office] = itemsFor(user);
  const rows = [
    ...recent.sites.filter((s) => has(s.name)).map((s) => ({ href: `/bens/${s.id}`, label: s.name, group: "Projetos recentes", icon: Building2 as React.ElementType })),
    ...[...work, ...office].filter((i) => has(i.label)).map((i) => ({ href: i.href, label: i.label, group: "Telas", icon: i.icon })),
    ...(t ? [{ href: `/?buscar=1&q=${encodeURIComponent(q.trim())}`, label: `Buscar “${q.trim()}” em todos os projetos`, group: "Busca", icon: Search as React.ElementType }] : []),
  ];
  const cur = Math.min(at, rows.length - 1);
  const close = () => {
    setOpen(false);
    setQ("");
    setAt(0);
  };
  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <DialogContent showCloseButton={false} className="top-[12vh] max-w-[600px] translate-y-0 gap-0 p-0 sm:max-w-[600px]">
        <DialogTitle className="sr-only">Buscar</DialogTitle>
        <DialogDescription className="sr-only">Digite para achar um projeto ou uma tela.</DialogDescription>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setAt(Math.max(0, Math.min(rows.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1))));
              }
              if (e.key === "Enter" && rows[cur]) {
                close();
                router.push(rows[cur].href);
              }
            }}
            aria-label="Buscar projeto ou tela"
            placeholder="Busque um projeto ou uma tela"
            className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
          />
          <button type="button" onClick={close} aria-label="Fechar busca" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted">
            <X className="size-4" />
          </button>
        </div>
        <div className="thin-scroll max-h-[50vh] overflow-y-auto p-2">
          {rows.map((r, i) => (
            <div key={r.href}>
              {rows[i - 1]?.group !== r.group && <p className="px-2 pt-2 pb-1 text-[13px] font-medium text-muted-foreground">{r.group}</p>}
              <Link href={r.href} onClick={close} onMouseMove={() => setAt(i)} className={cn("flex h-9 items-center gap-2.5 rounded-md px-2 text-[14px]", i === cur && "bg-accent")}>
                <r.icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{r.label}</span>
              </Link>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MenuLink({ href, icon: Icon, children, onClick }: { href: string; icon: React.ElementType; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="flex h-10 items-center gap-2.5 rounded-md px-2 text-[14px] hover:bg-muted lg:h-8">
      <Icon className="size-4 text-muted-foreground" /> {children}
    </Link>
  );
}

function AccountMenu({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const go = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label="Sua conta" className="shrink-0 rounded-full">
          <Avatar className="size-8 after:hidden">
            <AvatarFallback className="bg-lilac text-[12px] font-semibold text-foreground">{initials(user.name)}</AvatarFallback>
          </Avatar>
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" sideOffset={8} className="w-[300px] gap-0 p-2">
        <div className="grid px-2 pt-1 pb-2">
          <span className="truncate text-[14px] font-semibold">{user.name}</span>
          <span className="truncate text-[13px] text-muted-foreground">{user.email}</span>
        </div>
        <div className="mb-2 flex items-center gap-2 rounded-md bg-primary-soft px-2 py-2">
          <Building2 className="size-4 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{user.orgName}</span>
          <span className="text-[13px] text-muted-foreground">{roles[user.role]}</span>
        </div>
        <MenuLink href="/perfil" icon={UserRound} onClick={go}>Meu perfil</MenuLink>
        <MenuLink href="/equipe" icon={Users} onClick={go}>Equipe</MenuLink>
        <MenuLink href="/biblioteca" icon={Layers} onClick={go}>Danos e preços</MenuLink>
        <div className="my-2 border-t" />
        <div className="px-2 pb-1">
          <p className="mb-1.5 text-[13px] text-muted-foreground">Aparência</p>
          <ThemeSwitcher />
        </div>
        <div className="my-2 border-t" />
        <form action={logout}>
          <button className="flex h-10 w-full items-center gap-2.5 rounded-md px-2 text-[14px] hover:bg-muted lg:h-8">
            <LogOut className="size-4 text-muted-foreground" /> Sair
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function Topbar({ user, recent, pinned, onPin }: { user: SessionUser; recent: Recent; pinned: boolean; onPin: () => void }) {
  const [search, setSearch] = useState(false);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const icon = "grid size-10 shrink-0 place-items-center rounded-md text-foreground hover:bg-accent lg:size-8";
  return (
    <header className="sticky top-0 z-40 bg-chrome pt-[env(safe-area-inset-top)] print:hidden">
      <div className="flex h-14 items-center gap-1 px-2 lg:h-12 lg:gap-2 lg:pr-6">
        <button type="button" onClick={onPin} aria-label={pinned ? "Recolher o menu" : "Fixar o menu aberto"} aria-expanded={pinned} className={cn(icon, "max-lg:hidden")}>
          {pinned ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}
        </button>
        <button type="button" onClick={() => setDrawer(true)} aria-label="Abrir o menu" className={cn(icon, "lg:hidden")}>
          <Menu className="size-5" />
        </button>
        <Link href="/" aria-label="HubScan: início" className="flex h-10 shrink-0 items-center rounded-md px-1 lg:h-8">
          <BrandLogo className="h-[18px] lg:h-5" />
        </Link>
        <div className="flex min-w-0 flex-1 justify-end lg:justify-center lg:px-4">
          <button
            type="button"
            onClick={() => setSearch(true)}
            aria-label="Buscar projetos e telas"
            className="flex h-10 w-full max-w-[600px] items-center gap-2.5 rounded-md border bg-background px-3 text-left text-[14px] text-muted-foreground hover:border-input max-lg:ml-2 max-sm:w-10 max-sm:justify-center max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 max-sm:text-foreground lg:h-8"
          >
            <Search className="size-4 shrink-0 max-sm:size-5" />
            <span className="min-w-0 flex-1 truncate max-sm:hidden">Buscar projetos e telas</span>
            <span aria-hidden className="flex gap-1 font-mono text-[12px] leading-5 max-lg:hidden">
              <kbd className="rounded-sm bg-accent px-1">Ctrl</kbd>
              <kbd className="rounded-sm bg-accent px-1">K</kbd>
            </span>
          </button>
        </div>
        <button type="button" data-tour="ajuda" onClick={openHelp} aria-label="Ajuda" className={cn(icon, "xl:flex xl:w-auto xl:gap-1.5 xl:px-2 xl:text-[14px] xl:font-medium")}>
          <CircleHelp className="size-5 lg:size-[18px]" />
          <span className="max-xl:hidden">Ajuda</span>
        </button>
        <Link href="/academy" className="flex h-8 items-center gap-1.5 rounded-md px-2 text-[14px] font-medium hover:bg-accent max-xl:hidden">
          <GraduationCap className="size-[18px]" /> Academy
        </Link>
        <Button variant="outline" asChild className="text-primary max-lg:hidden">
          <Link href="/bens/importar">Abrir arquivo</Link>
        </Button>
        <Button variant="outline" asChild className="text-primary max-lg:hidden">
          <Link href="/capturar">Capturar</Link>
        </Button>
        <div className="flex px-1 lg:pl-1">
          <AccountMenu user={user} />
        </div>
      </div>
      <SearchDialog open={search} setOpen={setSearch} user={user} recent={recent} />
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" className="w-[min(300px,85vw)] gap-0 bg-chrome p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          <SheetTitle className="flex h-14 shrink-0 items-center px-4">
            <BrandLogo className="h-[18px]" />
            <span className="sr-only">Menu do HubScan</span>
          </SheetTitle>
          <div className="min-h-0 flex-1">
            <NavList user={user} recent={recent} wide onNavigate={() => setDrawer(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

/* ───────── Moldura ───────── */

/** Áreas que têm segunda coluna fixa. A tela de projeto monta a própria, com as seções do imóvel. */
function SectionColumn() {
  const p = useScreenPath();
  const item = (href: string, label: string, Icon: React.ElementType, extra?: { beta?: boolean; on?: boolean }) => ({ href, label, icon: <Icon />, active: extra?.on ?? p.startsWith(href), beta: extra?.beta });
  if (/^\/(mapas|modelos|capturar|envios)/.test(p))
    return <SubNav title="Levantamentos" items={[item("/mapas", "Mapas de danos", ImageIcon), item("/modelos", "Modelo 3D", Box, { beta: true }), item("/capturar", "Capturar", Video), item("/envios", "Envios", CloudUpload)]} />;
  if (/^\/(perfil|equipe|biblioteca)/.test(p))
    return <SubNav title="Configurações" items={[item("/perfil", "Meu perfil", UserRound), item("/equipe", "Equipe", Users), item("/biblioteca", "Danos e preços", Layers)]} />;
  if (/^\/(academy|aula|glossario)/.test(p)) {
    const gloss = p.includes("glossario");
    return <SubNav title="Academy" items={[item("/academy", "Aulas", GraduationCap, { on: !gloss }), item("/academy/glossario", "Glossário", BookOpen, { on: gloss }), item("/index", "Novidades", Sparkles)]} />;
  }
  return null;
}

/** Moldura da área logada: topo de 48 px, barra de ícones e conteúdo. */
export function AppShell({ user, recent, initialPinned, banner, children }: { user: SessionUser; recent: Recent; initialPinned: boolean; banner?: React.ReactNode; children: React.ReactNode }) {
  const pathname = useScreenPath();
  const [pinned, setPinned] = useState(initialPinned);
  const pin = () => {
    // cookie lido no servidor para o menu já renderizar no estado certo
    document.cookie = `${COLLAPSE_COOKIE}=${pinned ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
    setPinned(!pinned);
  };
  if (isImmersive(pathname)) return <main className="flex min-h-svh min-w-0 flex-col">{children}</main>;
  return (
    <div className="flex min-h-svh flex-col bg-chrome">
      {banner}
      <Topbar user={user} recent={recent} pinned={pinned} onPin={pin} />
      <div className="flex min-w-0 flex-1">
        <Rail user={user} recent={recent} pinned={pinned} />
        <div className="flex min-w-0 flex-1 bg-background max-lg:flex-col lg:rounded-tl-md">
          <SectionColumn />
          <main className="flex min-w-0 flex-1 flex-col">{children}</main>
        </div>
      </div>
    </div>
  );
}
